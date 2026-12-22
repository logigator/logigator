import { inject, Injectable } from '@angular/core';
import { CustomComponentRegistry } from '../components/custom/custom-component-registry.service';
import { Project } from '../project/project';
import { DefinitionBinding } from './definition-binding';

/**
 * Holds the one {@link DefinitionBinding} of every open component editor,
 * whether it is a tab or fills the main slot.
 */
@Injectable({ providedIn: 'root' })
export class DefinitionBindingService {
  private readonly registry = inject(CustomComponentRegistry);
  private readonly _bindings = new WeakMap<Project, DefinitionBinding>();

  /** Replaces the editor's binding, if it has one. */
  public bind(project: Project, masterTypeId: number): void {
    this.release(project);
    this._bindings.set(
      project,
      new DefinitionBinding(project, masterTypeId, this.registry)
    );
  }

  public release(project: Project): void {
    this._bindings.get(project)?.dispose();
    this._bindings.delete(project);
  }
}
