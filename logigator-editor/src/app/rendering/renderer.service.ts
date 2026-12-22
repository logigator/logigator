import { computed, inject, Injectable, signal } from '@angular/core';
import {
  autoDetectRenderer,
  Container,
  getCanvasTexture,
  Renderer,
  RendererType,
  WebGLRenderer
} from 'pixi.js';
import { ThemingService } from '../theming/theming.service';

/**
 * One acquired use of the shared renderer. `release()` is idempotent; the
 * renderer is destroyed when the last lease releases.
 */
export interface RendererLease {
  /**
   * Blits a scene root onto a canvas at its current transform, sized to the
   * canvas's CSS box at the device pixel ratio. Clears to the theme background.
   */
  render(container: Container, canvas: HTMLCanvasElement): void;
  release(): void;
}

/**
 * Owns the single PixiJS renderer shared by every canvas and every offscreen
 * consumer, so the page runs one rendering context however many canvases are
 * live. Created lazily on the first lease with a `webgl` → `canvas` ladder;
 * WebGL needs `multiView` (an off-DOM master canvas blitted to each target).
 * Destroyed when the last lease releases.
 *
 * Offscreen consumers don't lease: they read {@link renderer} directly and
 * gate on {@link available}.
 *
 * A browser may take the WebGL context away at any time. Until it returns,
 * nothing renders and the renderer counts as unavailable; PixiJS re-uploads
 * its resources on the return, and every consumer repaints when
 * {@link available} turns true again.
 */
@Injectable({ providedIn: 'root' })
export class RendererService {
  private readonly theming = inject(ThemingService);

  private readonly _renderer = signal<Renderer | null>(null);
  private _creating: Promise<Renderer> | null = null;
  private _leases = 0;

  private readonly _contextLost = signal(false);
  /** Whether the browser took the WebGL context away and has not returned it. */
  public readonly contextLost = this._contextLost.asReadonly();

  /** Whether a leased renderer is live; overlays gate their render on this. */
  public readonly available = computed(
    () => this._renderer() !== null && !this._contextLost()
  );

  /**
   * The live renderer for offscreen (render-to-texture) use, if any. `null`
   * from the moment the context is gone, which is before its event arrives.
   */
  public get renderer(): Renderer | null {
    const renderer = this._renderer();
    return renderer && !isContextLost(renderer) ? renderer : null;
  }

  /** Acquires the shared renderer, creating it on first use. */
  public async acquire(): Promise<RendererLease> {
    this._leases++;
    try {
      await this._ensureRenderer();
    } catch (err) {
      this._leases--;
      throw err;
    }
    let released = false;
    return {
      render: (container, canvas) => this._render(container, canvas),
      release: () => {
        if (released) {
          return;
        }
        released = true;
        this._release();
      }
    };
  }

  private async _ensureRenderer(): Promise<void> {
    if (this._renderer()) {
      return;
    }
    this._creating ??= autoDetectRenderer({
      // WebGPU is disabled: pixi 8.19's backend needs patches to work here at
      // all, and even patched it loses the GPU device on AMD/D3D12. See
      // docs/webgpu.md.
      preference: 'webgl',
      webgl: { multiView: true },
      width: 64,
      height: 64,
      antialias: true,
      powerPreference: 'high-performance',
      hello: false,
      // No scene node is interactive: input comes from PointerController.
      eventFeatures: {
        move: false,
        click: false,
        wheel: false,
        globalMove: false
      }
    });
    let renderer: Renderer;
    try {
      renderer = await this._creating;
    } finally {
      // Cleared on failure too, so a later lease starts a fresh attempt.
      this._creating = null;
    }
    if (this._leases === 0) {
      // Every lease was released while the renderer was still booting.
      renderer.destroy();
      return;
    }
    this._watchContext(renderer);
    this._renderer.set(renderer);
  }

  private _watchContext(renderer: Renderer): void {
    this._contextLost.set(false);
    if (!isWebGL(renderer)) {
      return;
    }
    // Added after PixiJS's own listeners, so its systems are already restored
    // when the consumers repaint.
    const canvas = renderer.context.canvas as HTMLCanvasElement;
    const follow = () => {
      if (this._renderer() === renderer) {
        this._contextLost.set(isContextLost(renderer));
      }
    };
    canvas.addEventListener('webglcontextlost', follow);
    canvas.addEventListener('webglcontextrestored', follow);
  }

  private _release(): void {
    this._leases--;
    const renderer = this._renderer();
    if (this._leases === 0 && renderer) {
      renderer.destroy();
      this._renderer.set(null);
      this._contextLost.set(false);
    }
  }

  private _render(container: Container, canvas: HTMLCanvasElement): void {
    const renderer = this.renderer;
    if (!renderer || container.destroyed) {
      return;
    }
    // pixi caches one CanvasSource per target canvas and writes its size back
    // onto the element every render, so the backing store must be sized
    // through the source (CSS size at the DPR resolution) and never via
    // canvas.width. The root projection divides by the source resolution, so
    // render space stays CSS pixels and the DPR only sharpens the backing
    // store. A no-op when nothing changed.
    getCanvasTexture(canvas).source.resize(
      Math.max(1, Math.round(canvas.clientWidth || 1)),
      Math.max(1, Math.round(canvas.clientHeight || 1)),
      window.devicePixelRatio || 1
    );
    renderer.render({
      container,
      target: canvas,
      clearColor: this.theming.currentTheme().background
    });
  }
}

function isWebGL(renderer: Renderer): renderer is WebGLRenderer {
  return renderer.type === RendererType.WEBGL;
}

function isContextLost(renderer: Renderer): boolean {
  return isWebGL(renderer) && renderer.context.isLost;
}
