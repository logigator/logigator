import {
  AfterViewInit,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  OnDestroy,
  signal,
  untracked,
  ViewChild
} from '@angular/core';
import { TranslationService } from '../../translation/translation.service';
import { Point } from 'pixi.js';
import { Subscription } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ToastService } from '../../logging/toast.service';
import { LoadFailuresService } from '../../app-version/load-failures.service';
import {
  componentBodiesAt,
  holdInputAt
} from '../../rendering/interaction/body-hit';
import { PointerController } from '../../rendering/interaction/pointer-controller';
import { PointerInput } from '../../rendering/interaction/pointer-input';
import { DragSession } from '../../rendering/drag-session';
import { HoldSession } from '../../rendering/sessions/hold.session';
import { PanSession } from '../../rendering/sessions/pan.session';
import { Project } from '../../project/project';
import type {
  SubCircuitWatch,
  WatchLevel
} from '../../components/custom/sub-circuit-watch';
import {
  RendererLease,
  RendererService
} from '../../rendering/renderer.service';

/**
 * Renderer for {@link SubCircuitWatch}: a canvas blitted through the shared app
 * renderer, showing the active level's headless project. Fits the content when
 * a level first shows, then pans/zooms through the project's own viewport
 * controller. Input runs through the shared PointerController; the tool stream
 * is a PanSession whose tap action routes to the model (inner input /
 * drill-down / data inspector), or a HoldSession for a press on an inner
 * `hold` user input operated on the canvas, which holds its one slot for the
 * gesture. Re-blits on engine changes (`render$`), viewport/theme changes
 * (`ticker$`) and host resizes.
 */
@Component({
  selector: 'app-sub-circuit-watch',
  host: { class: 'block h-full' },
  template: `<canvas
    #canvas
    class="block h-full w-full touch-none"
    [class.cursor-grabbing]="grabbing()"
  ></canvas>`
})
export class SubCircuitWatchComponent implements AfterViewInit, OnDestroy {
  public readonly inspection = input.required<SubCircuitWatch>();

  private readonly rendererService = inject(RendererService);
  private readonly injector = inject(Injector);
  private readonly toast = inject(ToastService);
  private readonly loadFailures = inject(LoadFailuresService);
  private readonly translation = inject(TranslationService);

  @ViewChild('canvas', { static: true })
  private readonly canvas!: ElementRef<HTMLCanvasElement>;

  private lease: RendererLease | null = null;
  private destroyed = false;
  private resizeObserver: ResizeObserver | null = null;
  private readonly subs = new Subscription();
  private tickerSub: Subscription | null = null;

  private controller: PointerController | null = null;
  private readonly session = signal<DragSession | null>(null);
  // A navigation drag: middle or right button, or two fingers.
  private readonly navDragging = signal(false);

  /** A closed hand while a drag pans the watch; a tap there acts instead. */
  protected readonly grabbing = computed(() => {
    const session = this.session();
    return (
      this.navDragging() || (session instanceof PanSession && session.panning())
    );
  });

  /**
   * The visible level's project, or null once there is none to draw. Closing
   * the watch destroys the model's sessions and empties its level stack while
   * this component still lives for a cycle, so late pointer moves, resizes and
   * re-blits must find nothing rather than a dead project.
   */
  private get project(): Project | null {
    const project = this.inspection().activeLevel()?.session.project;
    return project && !project.destroyed ? project : null;
  }

  ngAfterViewInit(): void {
    this.subs.add(this.inspection().render$.subscribe(() => this.render()));

    this.resizeObserver = new ResizeObserver(() => {
      this.syncViewportSize();
      this.render();
    });
    this.resizeObserver.observe(this.canvas.nativeElement);

    this.controller = new PointerController({
      canvas: this.canvas.nativeElement,
      project: () => this.project,
      nav: {
        pan: (delta) => this.pan(delta),
        zoomIn: (center) => this.project?.viewport.zoomIn(center),
        zoomOut: (center) => this.project?.viewport.zoomOut(center),
        zoomBy: (factor, center) =>
          this.project?.viewport.zoomBy(factor, center),
        setActive: (active) => this.navDragging.set(active)
      },
      tool: {
        down: (input) => this.startSession(input),
        move: (input) => {
          this.session()?.onMove(input);
          this.render();
        },
        up: () => {
          this.session()?.onEnd();
          this.session.set(null);
        },
        cancel: () => this.cancelSession()
      }
    });

    effect(
      () => {
        const level = this.inspection().activeLevel();
        untracked(() => this.showLevel(level));
      },
      { injector: this.injector }
    );

    // A graphics context that returns has lost what was drawn.
    effect(
      () => {
        if (this.rendererService.available()) untracked(() => this.render());
      },
      { injector: this.injector }
    );

    void this.rendererService
      .acquire()
      .then((lease) => {
        if (this.destroyed) {
          lease.release();
          return;
        }
        this.lease = lease;
        this.render();
      })
      .catch((err) => {
        if (this.loadFailures.report(err, 'SubCircuitWatchComponent')) return;
        this.toast.error(
          this.translation.translate('watch.rendererFailed'),
          'SubCircuitWatchComponent',
          err
        );
      });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.cancelSession();
    this.controller?.destroy();
    this.subs.unsubscribe();
    this.tickerSub?.unsubscribe();
    this.resizeObserver?.disconnect();
    this.lease?.release();
    this.lease = null;
  }

  private startSession(input: PointerInput): void {
    const project = this.project;
    if (!project) {
      return;
    }
    const holdInput = holdInputAt(project, input.grid);
    const hold = holdInput ? this.inspection().holdFor(holdInput, 0) : null;
    if (hold) {
      this.session.set(new HoldSession(hold.press, hold.release));
      return;
    }
    this.session.set(
      new PanSession(project, input.global, input.grid, (tap) => {
        const [component] = componentBodiesAt(project, tap);
        if (component) {
          this.inspection().activate(component);
        }
      })
    );
  }

  /**
   * Swaps the view to a level: ticker rewire, sizing, one-time fit. `level` is
   * undefined once the watch closed, with nothing left to show.
   */
  private showLevel(level: WatchLevel | undefined): void {
    // A drag never survives a level swap — the session holds the old project.
    this.cancelSession();
    this.tickerSub?.unsubscribe();
    if (!level) {
      this.tickerSub = null;
      return;
    }
    // Fires on zoom and theme re-tints — anything that changed the project
    // without an engine snapshot. Panning renders directly.
    this.tickerSub = level.session.project.ticker$.subscribe(() =>
      this.render()
    );
    this.syncViewportSize();
    if (level.needsFit) {
      level.needsFit = false;
      this.fitToContent();
    }
    this.render();
  }

  private cancelSession(): void {
    this.session()?.onCancel();
    this.session.set(null);
  }

  /**
   * Pans and re-blits directly: unlike the zooms, `Project.pan` emits no ticker
   * event (the board pans with its ticker already running).
   */
  private pan(delta: Point): void {
    this.project?.viewport.pan(delta);
    this.render();
  }

  /**
   * Sizes the project viewport to the canvas's CSS box. The backing store is
   * owned by the watch renderer's cached CanvasSource and resized per render.
   */
  private syncViewportSize(): void {
    const rect = this.canvas.nativeElement.getBoundingClientRect();
    this.project?.viewport.resizeViewport(
      Math.max(1, Math.round(rect.width)),
      Math.max(1, Math.round(rect.height))
    );
  }

  private fitToContent(): void {
    const project = this.project;
    if (!project) {
      return;
    }
    const bounds = project.getContentBounds();
    const { width, height } = this.canvas.nativeElement.getBoundingClientRect();
    if (!bounds || width <= 0 || height <= 0) {
      return;
    }
    const gs = environment.gridSize;
    const marginPx = 24;
    const target = Math.min(
      1,
      (width - 2 * marginPx) / (bounds.width * gs),
      (height - 2 * marginPx) / (bounds.height * gs)
    );
    // zoomBy clamps onto the zoom ladder and re-tunes line weights.
    project.viewport.zoomBy(target / project.scale.x);
    const scale = project.scale.x;
    project.viewport.setPosition(
      new Point(
        width / 2 - (bounds.x + bounds.width / 2) * gs * scale,
        height / 2 - (bounds.y + bounds.height / 2) * gs * scale
      )
    );
  }

  private render(): void {
    const project = this.project;
    if (this.destroyed || !this.lease || !project) {
      return;
    }
    // No cull pass runs on watch renders — force every entry visible so a
    // stale `culled` bit can't hide content.
    project.uncull();
    this.lease.render(project, this.canvas.nativeElement);
  }
}
