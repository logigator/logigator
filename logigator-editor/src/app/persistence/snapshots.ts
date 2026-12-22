import type { Project } from '../project/project';
import { Component } from '../components/component';
import type { Wire } from '../wires/wire';
import type { CustomComponentRegistry } from '../components/custom/custom-component-registry.service';
import {
  CUSTOM_TYPE_ID_BASE,
  CustomComponentDefinition,
  remapComponentTypes,
  SerializedCircuitBody,
  SerializedComponentBody,
  SerializedWireBody,
  SnapshotDefinition,
  toPersistedDefinition
} from '@logigator/core';

/**
 * The snapshot codec shared by every transport. It owns which custom
 * definitions a document embeds, their provenance and the session ↔ file-local
 * type-id remap, but no byte layout. Ingesting the definitions back is
 * `CustomComponentRegistry.ingestSnapshots`, since that mutates the registry.
 */

export function serializeComponentBody(
  component: Component
): SerializedComponentBody {
  return {
    type: component.config.type,
    pos: [component.position.x, component.position.y],
    ...(component.direction ? { direction: component.direction } : {}),
    options: Object.fromEntries(
      Object.entries(component.options).map(([key, opt]) => [key, opt.value])
    ),
    ...Component.serializeNegations(component)
  };
}

export function serializeWireBody(wire: Wire): SerializedWireBody {
  return {
    pos: [Math.floor(wire.position.x), Math.floor(wire.position.y)],
    direction: wire.direction,
    length: wire.length
  };
}

export function serializeProjectBody(project: Project): SerializedCircuitBody {
  const components: SerializedComponentBody[] = [];
  for (const component of project.components) {
    components.push(serializeComponentBody(component));
  }
  const wires: SerializedWireBody[] = [];
  for (const wire of project.wires) {
    wires.push(serializeWireBody(wire));
  }
  return { components, wires };
}

export interface CollectedSnapshots {
  definitions: SnapshotDefinition[];
  /**
   * `sessionType → fileLocalType` for every embedded custom, applied to the
   * document body by the caller. The inverse of the map
   * {@link CustomComponentRegistry.ingestSnapshots} returns.
   */
  sessionToLocal: ReadonlyMap<number, number>;
}

/**
 * Emits one {@link SnapshotDefinition} per distinct custom a project
 * transitively places, plus the `sessionType → fileLocalType` map for the
 * document body.
 *
 * Session types whose definitions would be stored identically share one. The
 * same state of a master is frozen under several session types when it is
 * placed beside a component that embeds it, or placed again after a reload.
 * The whole content is compared, never `source` alone: unsaved edits give two
 * different circuits the same version.
 *
 * Output is deterministic and session-order-independent: definitions are
 * numbered from {@link CUSTOM_TYPE_ID_BASE} in first-encounter order, and every
 * nested type reference is rewritten to those file-local ids. Built-in types
 * pass through.
 */
export function collectSnapshots(
  project: Project,
  registry: CustomComponentRegistry
): CollectedSnapshots {
  // Session type → the first session type found with the same content.
  const canonical = new Map<number, number>();
  const byContent = new Map<string, number>();

  // Children first, so the nested references two definitions are compared by
  // are canonical already.
  const canonicalize = (sessionType: number): void => {
    if (canonical.has(sessionType)) return;
    const def = registry.getDefinition(sessionType);
    if (!def) return; // built-in or unknown — not embedded
    // Set before descending, so a document with a cycle still terminates.
    canonical.set(sessionType, sessionType);
    for (const c of def.circuit?.components ?? []) canonicalize(c.type);

    // The persisted form, because it does not depend on element order.
    const content = JSON.stringify(
      toPersistedDefinition(toSnapshotDefinition(def, 0, canonical, registry))
    );
    const first = byContent.get(content);
    if (first === undefined) byContent.set(content, sessionType);
    else canonical.set(sessionType, first);
  };

  const canonicalToLocal = new Map<number, number>();
  const visit = (sessionType: number): void => {
    const type = canonical.get(sessionType);
    if (type === undefined || canonicalToLocal.has(type)) return;
    canonicalToLocal.set(type, CUSTOM_TYPE_ID_BASE + canonicalToLocal.size);
    // Nested customs are embedded even when never placed in the body.
    for (const c of registry.getDefinition(type)?.circuit?.components ?? []) {
      visit(c.type);
    }
  };

  for (const component of project.components) {
    canonicalize(component.config.type);
    visit(component.config.type);
  }

  const sessionToLocal = new Map<number, number>();
  for (const [sessionType, type] of canonical) {
    sessionToLocal.set(sessionType, canonicalToLocal.get(type)!);
  }

  const definitions = [...canonicalToLocal].map(([type, local]) =>
    toSnapshotDefinition(
      registry.getDefinition(type)!,
      local,
      sessionToLocal,
      registry
    )
  );

  return { definitions, sessionToLocal };
}

/** The document form of one definition, nested types translated by `types`. */
function toSnapshotDefinition(
  def: CustomComponentDefinition,
  type: number,
  types: ReadonlyMap<number, number>,
  registry: CustomComponentRegistry
): SnapshotDefinition {
  const circuit = def.circuit ?? { components: [], wires: [] };
  return {
    type,
    // The provenance id goes through the promotion alias map: a snapshot
    // frozen before its master's upload holds the browser id, and the alias
    // table is device-local, so a document must carry the current id. The
    // frozen version stays as it is — it says which state froze, not where
    // the master lives — defaulting to 1, since an id with no version emits
    // no usable provenance and the instance re-orphans on reload. `origin`
    // is resolved live, so a promoted master reads 'server', and falls back
    // to the frozen kind once the master is gone.
    source:
      def.id !== undefined
        ? {
            id: registry.currentIdForId(def.id),
            version: def.version ?? 1,
            origin:
              registry.resolveMaster(def.typeId)?.master.source ?? def.source
          }
        : undefined,
    name: def.name,
    symbol: def.symbol,
    description: def.description,
    numInputs: def.numInputs,
    numOutputs: def.numOutputs,
    labels: [...def.labels],
    components: remapComponentTypes(circuit.components, types),
    wires: circuit.wires.map((w) => ({
      pos: [w.pos[0], w.pos[1]],
      direction: w.direction,
      length: w.length
    }))
  };
}
