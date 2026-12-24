import { Component, computed, inject, input } from '@angular/core';
import { LgButton, LgTooltip } from '@logigator/ui';
import { ComponentActionContext } from '../../component-action';
import { CustomComponentRegistry } from '../custom-component-registry.service';
import { UserService } from '../../../user/user.service';
import { UploadCoordinatorService } from '../../../ui/upload/upload-coordinator.service';
import { resolveMasterSignal } from './resolve-master.signal';
import { TranslateDirective } from '../../../translation/translate.directive';

/**
 * Shown only when the selection resolves to a local master, and disabled with
 * a hint when signed out.
 */
@Component({
  selector: 'app-upload-component-action',
  imports: [LgButton, LgTooltip, TranslateDirective],
  host: { class: 'contents' },
  template: `<ng-container *appTranslate="let t">
    @if (visible()) {
      <button
        lgButton
        disabledInteractive
        size="sm"
        icon="ph ph-cloud-arrow-up"
        severity="info"
        [outlined]="true"
        class="w-full"
        [disabled]="!authenticated()"
        [lgTooltip]="
          authenticated()
            ? ''
            : t(offline() ? 'session.offline' : 'uploadComponent.signInTooltip')
        "
        tooltipPosition="top"
        (onClick)="upload()"
      >
        {{ t('uploadComponent.button') }}
      </button>
    }
  </ng-container>`
})
export class UploadComponentActionComponent {
  public readonly context = input.required<ComponentActionContext>();

  private readonly registry = inject(CustomComponentRegistry);
  private readonly uploadCoordinator = inject(UploadCoordinatorService);
  private readonly userService = inject(UserService);

  private readonly resolved = resolveMasterSignal(
    this.registry,
    () => this.context().config.type
  );

  protected readonly visible = computed(
    () => this.resolved()?.master.source === 'browser'
  );

  protected readonly authenticated = computed(
    () => this.userService.user() !== null
  );

  protected readonly offline = this.userService.offline;

  protected upload(): void {
    const resolved = this.resolved();
    if (!resolved) return;
    void this.uploadCoordinator.requestUpload({
      kind: 'component',
      masterTypeId: resolved.masterTypeId
    });
  }
}
