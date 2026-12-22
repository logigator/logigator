import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  DialogService,
  LgAccordion,
  LgAccordionPanel,
  LgBadge,
  LgButton,
  LgCard,
  LgIconField,
  LgInputIcon,
  LgInputText
} from '@logigator/ui';
import { ComponentCategory } from '@logigator/core';
import { DialogId } from '../../../analytics/analytics.mapping';
import { MobileUiService } from '../../../layout/mobile-ui.service';
import { NewComponentDialogComponent } from '../../dialogs/new-component-dialog/new-component-dialog.component';
import { TranslationService } from '../../../translation/translation.service';
import { ComponentProviderService } from '../../../components/component-provider.service';
import { ComponentListCategoryComponent } from '../component-list-category/component-list-category.component';
import { ProjectService } from '../../../project/project.service';
import { ProjectMetadataStore } from '../../../persistence/project-metadata.store';
import { CustomComponentRegistry } from '../../../components/custom/custom-component-registry.service';
import {
  ComponentConfig,
  resolveLocalizableText
} from '../../../components/component-config.model';
import { TranslateDirective } from '../../../translation/translate.directive';
import { TranslationKey } from '../../../translation/translation-key.model';

/** The built-in categories, in palette order; User Components follow them. */
const BUILT_IN_PALETTE_CATEGORIES = [
  ComponentCategory.LOGIC_GATES,
  ComponentCategory.INPUTS,
  ComponentCategory.OUTPUTS,
  ComponentCategory.ADDERS_SELECTORS,
  ComponentCategory.MEMORY,
  ComponentCategory.TIMING
] as const;

/**
 * The folded category keys. Folded rather than open, so a category the user
 * has never seen (one added by an update) opens.
 */
export const PALETTE_COLLAPSED_STORAGE_KEY = 'logigator.palette.collapsed';

const ALL_PALETTE_KEYS: readonly string[] = [
  ...BUILT_IN_PALETTE_CATEGORIES,
  ComponentCategory.USER
];

/** A palette category rendered as one accordion panel. */
interface PaletteCategory {
  /** Stable accordion-panel key. */
  key: string;
  labelKey: TranslationKey;
  /** Already filtered by the active search. */
  components: ComponentConfig[];
}

@Component({
  selector: 'app-component-list',
  imports: [
    LgInputText,
    FormsModule,
    LgIconField,
    LgInputIcon,
    LgAccordion,
    LgAccordionPanel,
    LgBadge,
    LgButton,
    LgCard,
    ComponentListCategoryComponent,
    TranslateDirective
  ],
  templateUrl: './component-list.component.html'
})
export class ComponentListComponent {
  private readonly componentProviderService = inject(ComponentProviderService);
  private readonly projectService = inject(ProjectService);
  private readonly metadataStore = inject(ProjectMetadataStore);
  private readonly registry = inject(CustomComponentRegistry);
  private readonly translation = inject(TranslationService);
  private readonly dialogService = inject(DialogService);
  private readonly mobileUi = inject(MobileUiService);

  public readonly searchText = signal('');

  public readonly searchActive = computed(
    () => this.searchText().trim().length > 0
  );

  /**
   * All categories, filtered by the current search, which drops those with no
   * matches. Without a search, User Components stays even when empty: its
   * section then offers to create one.
   */
  public readonly categories = computed<PaletteCategory[]>(() => {
    const search = this.searchText().trim().toLowerCase();

    const byCategory = this.componentProviderService.componentsByCategory();
    const raw: PaletteCategory[] = BUILT_IN_PALETTE_CATEGORIES.map(
      (category) => ({
        key: category,
        labelKey: `components.category.${category}` as const,
        components: byCategory.get(category) ?? []
      })
    );
    raw.push({
      key: ComponentCategory.USER,
      labelKey: 'components.category.user',
      components: this.userComponents()
    });

    return raw
      .map((cat) => ({
        ...cat,
        components: search
          ? cat.components.filter((comp) => this.matches(comp, search))
          : cat.components
      }))
      .filter(
        (cat) =>
          cat.components.length > 0 ||
          (!search && cat.key === ComponentCategory.USER)
      );
  });

  /** Panel keys, honored when not searching. */
  private readonly manualOpen = signal<string[]>(loadOpenKeys());

  /** Every matching category while searching, otherwise the manual state. */
  public readonly openPanels = computed(() =>
    this.searchActive()
      ? this.categories().map((cat) => cat.key)
      : this.manualOpen()
  );

  /** Ignored while search drives the state. */
  public onPanelChange(
    value: string | number | string[] | number[] | null | undefined
  ): void {
    if (this.searchActive()) return;
    const open = (
      Array.isArray(value) ? value : value != null ? [value] : []
    ).map(String);
    this.manualOpen.set(open);
    saveCollapsed(ALL_PALETTE_KEYS.filter((key) => !open.includes(key)));
  }

  /**
   * User masters, newest-edited first. While editing a component, the edited
   * master and anything transitively depending on it are excluded: placing
   * either would close a cycle.
   */
  public readonly userComponents = computed(() => {
    // A save or promotion re-stamps a master and bumps this revision; read it
    // so the ordering recomputes when a master's `lastEdited` changes.
    this.registry.revision();

    const all = this.componentProviderService.userComponents();
    const active = this.projectService.activeProject();
    const meta = active ? this.metadataStore.getMetadata(active) : undefined;
    const masterTypeId =
      meta?.type === 'comp' && meta.id
        ? this.registry.masterTypeIdForId(meta.id)
        : undefined;

    const visible =
      masterTypeId === undefined
        ? all
        : all.filter(
            (config) => !this.registry.wouldCycle(masterTypeId, config.type)
          );

    return this.sortByLastEdited(visible);
  });

  protected newComponent(): void {
    // On mobile the palette is a sheet, which would cover the new board.
    this.mobileUi.close();
    this.dialogService.open(NewComponentDialogComponent, {
      header: this.translation.translate(
        'titleBar.menuBar.file.items.newComponent.label'
      ),
      width: '40rem',
      modal: true,
      closable: true,
      telemetryId: DialogId.NewComponent
    });
  }

  private matches(config: ComponentConfig, search: string): boolean {
    return this.name(config).toLowerCase().includes(search);
  }

  private name(config: ComponentConfig): string {
    return resolveLocalizableText(config.name, (key) =>
      this.translation.translate(key)
    );
  }

  /**
   * Newest `lastEdited` first, name-compared on ties so the order is
   * deterministic. Masters with no timestamp sort last.
   */
  private sortByLastEdited(configs: ComponentConfig[]): ComponentConfig[] {
    return [...configs].sort((a, b) => {
      const ta = this.registry.getDefinition(a.type)?.lastEdited ?? 0;
      const tb = this.registry.getDefinition(b.type)?.lastEdited ?? 0;
      if (tb !== ta) return tb - ta;
      return this.name(a).localeCompare(this.name(b));
    });
  }
}

function loadOpenKeys(): string[] {
  let collapsed: unknown = [];
  try {
    collapsed = JSON.parse(
      localStorage.getItem(PALETTE_COLLAPSED_STORAGE_KEY) ?? '[]'
    );
  } catch {
    // Unreadable storage or a corrupt value: everything opens.
  }
  return Array.isArray(collapsed)
    ? ALL_PALETTE_KEYS.filter((key) => !collapsed.includes(key))
    : [...ALL_PALETTE_KEYS];
}

function saveCollapsed(keys: string[]): void {
  try {
    localStorage.setItem(PALETTE_COLLAPSED_STORAGE_KEY, JSON.stringify(keys));
  } catch {
    // Private-mode / disabled storage: the fold state lasts the session only.
  }
}
