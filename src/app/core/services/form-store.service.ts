import { Injectable, computed, signal, inject, DestroyRef } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { debounceTime, switchMap, tap, catchError, filter, EMPTY } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import {
  FormDefinition,
  Page,
  FormBlock,
  BlockType,
  BlockContent,
  BlockProperties,
  FormSettings,
  PageLogicRouter,
} from '../models/form.schema';
import { BlockFactoryService } from './block-factory.service';
import { FormDataService } from './form-data.service';

@Injectable({
  providedIn: 'root',
})
export class FormStoreService {
  private readonly _blockFactory = inject(BlockFactoryService);
  private readonly _dataService = inject(FormDataService);
  private readonly _destroyRef = inject(DestroyRef);

  // =================================================================
  // 1. PRIVATE STATE SIGNALS
  // =================================================================
  private readonly _form = signal<FormDefinition>(this._createEmptyForm());
  private readonly _activePageId = signal<string | null>(null);
  private readonly _activeBlockId = signal<string | null>(null);

  /** Gates auto-save: true only after hydration/init completes. */
  private readonly _hydrated = signal(false);

  private readonly _saveStatus = signal<'idle' | 'saving' | 'saved' | 'error'>('idle');

  // =================================================================
  // 2. PUBLIC READONLY ACCESSORS
  // =================================================================
  readonly form = this._form.asReadonly();
  readonly activePageId = this._activePageId.asReadonly();
  readonly activeBlockId = this._activeBlockId.asReadonly();
  readonly saveStatus = this._saveStatus.asReadonly();

  // =================================================================
  // AUTO-SAVE (debounced reaction to form changes)
  // =================================================================
  constructor() {
    toObservable(this._form)
      .pipe(
        filter((): boolean => this._hydrated()),
        debounceTime(500),
        tap(() => this._saveStatus.set('saving')),
        switchMap((form) =>
          this._dataService.saveForm$(form).pipe(
            catchError((err: unknown) => {
              console.error('Auto-save failed:', err);
              this._saveStatus.set('error');
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(this._destroyRef),
      )
      .subscribe(() => this._saveStatus.set('saved'));
  }

  // =================================================================
  // 3. COMPUTED SIGNALS
  // =================================================================
  readonly blocksMap = computed(() => this._form().blocks);
  readonly pages = computed(() => this._form().pages);

  readonly activePage = computed(() => {
    const pageId = this._activePageId();
    return this.pages().find((p) => p.id === pageId) ?? null;
  });

  readonly activePageBlocks = computed(() => {
    const page = this.activePage();
    const blocks = this.blocksMap();
    if (!page) return [];
    return page.blockIds.map((id) => blocks[id]).filter((b): b is FormBlock => !!b);
  });

  readonly activeBlock = computed(() => {
    const id = this._activeBlockId();
    return id ? (this._form().blocks[id] ?? null) : null;
  });

  // =================================================================
  // 4. SELECTION ACTIONS
  // =================================================================

  /**
   * Selects a page and clears any active block selection.
   */
  selectPage(pageId: string): void {
    this._activePageId.set(pageId);
    this._activeBlockId.set(null);
  }

  /**
   * Selects a block and ensures its parent page is also active.
   */
  selectBlock(blockId: string): void {
    const block = this._form().blocks[blockId];
    if (!block) return;
    this._activePageId.set(block.parentPageId);
    this._activeBlockId.set(blockId);
  }

  /**
   * Clears block selection only.
   */
  clearBlockSelection(): void {
    this._activeBlockId.set(null);
  }

  // =================================================================
  // 5. FORM SETTINGS
  // =================================================================

  readonly settings = computed(() => this._form().settings);

  /**
   * Merges partial settings changes into the current form settings.
   */
  updateSettings(changes: Partial<FormSettings>): void {
    this._form.update((current) => ({
      ...current,
      settings: { ...current.settings, ...changes },
    }));
  }

  /**
   * Updates the form's title.
   */
  updateTitle(title: string): void {
    this._form.update((current) => ({ ...current, title }));
  }

  // =================================================================
  // 6. FORM LOADING
  // =================================================================

  /**
   * Immediately clears all state. Called by the resolver before navigation
   * completes to prevent stale data from flashing.
   */
  resetState(): void {
    this._hydrated.set(false);
    this._saveStatus.set('idle');
    this._form.set(this._createEmptyForm());
    this._activePageId.set(null);
    this._activeBlockId.set(null);
  }

  /**
   * Hydrates the store with a pre-fetched form (from the resolver).
   * Auto-selects the first page.
   */
  hydrateForm(formData: FormDefinition): void {
    this._form.set(formData);
    if (formData.pages.length > 0) {
      this._activePageId.set(formData.pages[0].id);
    }
    this._hydrated.set(true);
  }

  /**
   * Initializes a new empty form with the given ID.
   */
  initEmptyForm(id: string): void {
    this._form.set({
      id,
      title: 'Untitled Form',
      workspaceId: 'ws_001',
      settings: {
        showProgressBar: true,
      },
      pages: [],
      blocks: {},
    });
    this._activePageId.set(null);
    this._activeBlockId.set(null);
    this._hydrated.set(true);
  }

  // =================================================================
  // 6. PAGE ACTIONS
  // =================================================================

  addPage(): void {
    const newPage: Page = {
      id: `page_${uuidv4()}`,
      title: 'New Step',
      blockIds: [],
    };
    this._form.update((current) => ({
      ...current,
      pages: [...current.pages, newPage],
    }));
    this._activePageId.set(newPage.id);
    this._activeBlockId.set(null);
  }

  updatePage(pageId: string, changes: Partial<Page>): void {
    this._form.update((current) => ({
      ...current,
      pages: current.pages.map((p) => (p.id === pageId ? { ...p, ...changes } : p)),
    }));
  }

  /**
   * Deletes a page and all of its blocks from the form.
   * Auto-selects the nearest remaining page, or clears selection if none left.
   */
  deletePage(pageId: string): void {
    const current = this._form();
    const pageIndex = current.pages.findIndex((p) => p.id === pageId);
    if (pageIndex === -1) return;

    const page = current.pages[pageIndex];

    // Remove the page's blocks from the blocks map
    const remainingBlocks = { ...current.blocks };
    page.blockIds.forEach((blockId) => delete remainingBlocks[blockId]);

    // Remove the page itself
    const remainingPages = current.pages.filter((p) => p.id !== pageId);

    this._form.set({
      ...current,
      pages: remainingPages,
      blocks: remainingBlocks,
    });

    // Auto-select nearest page or clear
    if (this._activePageId() === pageId) {
      if (remainingPages.length > 0) {
        const nextIndex = Math.min(pageIndex, remainingPages.length - 1);
        this._activePageId.set(remainingPages[nextIndex].id);
      } else {
        this._activePageId.set(null);
      }
      this._activeBlockId.set(null);
    }
  }

  /**
   * Sets or replaces the branching logic for a specific page.
   */
  updatePageLogic(pageId: string, logic: PageLogicRouter | undefined): void {
    this._form.update((current) => ({
      ...current,
      pages: current.pages.map((p) => (p.id === pageId ? { ...p, logic } : p)),
    }));
  }

  reorderPages(newIndex: number, previousIndex: number): void {
    this._form.update((current) => {
      const pages = [...current.pages];
      const [movedPage] = pages.splice(previousIndex, 1);
      pages.splice(newIndex, 0, movedPage);
      return { ...current, pages };
    });
  }

  // =================================================================
  // 7. BLOCK ACTIONS
  // =================================================================

  addBlock(pageId: string, type: BlockType): void {
    const newBlock = this._blockFactory.createBlock(type, pageId);

    this._form.update((current) => ({
      ...current,
      blocks: { ...current.blocks, [newBlock.id]: newBlock },
      pages: current.pages.map((p) =>
        p.id === pageId ? { ...p, blockIds: [...p.blockIds, newBlock.id] } : p,
      ),
    }));

    this._activeBlockId.set(newBlock.id);
  }

  /**
   * Updates a block's content (label).
   */
  updateBlockContent(blockId: string, content: Partial<BlockContent>): void {
    this._form.update((current) => {
      const block = current.blocks[blockId];
      if (!block) return current;
      return {
        ...current,
        blocks: {
          ...current.blocks,
          [blockId]: {
            ...block,
            content: { ...block.content, ...content },
          },
        },
      };
    });
  }

  /**
   * Merges partial property changes into an existing block's properties.
   * The `kind` discriminant is always preserved from the existing block.
   *
   * Note: The `as BlockProperties` cast is required because TypeScript cannot
   * verify that spreading a discriminated union member with a Partial produces
   * a valid union member. This is safe because `kind` is readonly and the
   * spread preserves it from `block.properties`.
   */
  updateBlockProperties(blockId: string, properties: Partial<BlockProperties>): void {
    this._form.update((current) => {
      const block = current.blocks[blockId];
      if (!block) return current;
      return {
        ...current,
        blocks: {
          ...current.blocks,
          [blockId]: {
            ...block,
            properties: { ...block.properties, ...properties } as BlockProperties,
          },
        },
      };
    });
  }

  deleteBlock(blockId: string, pageId: string): void {
    this._form.update((current) => {
      const { [blockId]: _, ...remainingBlocks } = current.blocks;

      const updatedPages = current.pages.map((p) => {
        if (p.id === pageId) {
          return { ...p, blockIds: p.blockIds.filter((id) => id !== blockId) };
        }
        return p;
      });

      return { ...current, blocks: remainingBlocks, pages: updatedPages };
    });

    if (this._activeBlockId() === blockId) {
      this._activeBlockId.set(null);
    }
  }

  moveBlock(
    previousPageId: string,
    targetPageId: string,
    previousIndex: number,
    newIndex: number,
  ): void {
    this._form.update((current) => {
      const sourcePage = current.pages.find((p) => p.id === previousPageId);
      const targetPage = current.pages.find((p) => p.id === targetPageId);

      if (!sourcePage || !targetPage) return current;

      const movedBlockId = sourcePage.blockIds[previousIndex];

      const updatedPages = current.pages.map((page) => {
        if (page.id === previousPageId && page.id === targetPageId) {
          const newIds = [...page.blockIds];
          const [id] = newIds.splice(previousIndex, 1);
          newIds.splice(newIndex, 0, id);
          return { ...page, blockIds: newIds };
        }

        if (page.id === previousPageId) {
          return { ...page, blockIds: page.blockIds.filter((_, i) => i !== previousIndex) };
        }

        if (page.id === targetPageId) {
          const newIds = [...page.blockIds];
          newIds.splice(newIndex, 0, movedBlockId);
          return { ...page, blockIds: newIds };
        }

        return page;
      });

      const updatedBlocks = { ...current.blocks };
      if (previousPageId !== targetPageId) {
        updatedBlocks[movedBlockId] = {
          ...updatedBlocks[movedBlockId],
          parentPageId: targetPageId,
        };
      }

      return { ...current, pages: updatedPages, blocks: updatedBlocks };
    });
  }

  changeBlockType(blockId: string, newType: BlockType): void {
    this._form.update((current) => {
      const oldBlock = current.blocks[blockId];
      if (!oldBlock) return current;

      const template = this._blockFactory.createBlock(newType, oldBlock.parentPageId);
      const updatedBlock: FormBlock = {
        ...oldBlock,
        type: newType,
        properties: { ...template.properties, required: oldBlock.properties.required },
      };

      return { ...current, blocks: { ...current.blocks, [blockId]: updatedBlock } };
    });
  }

  // =================================================================
  // 8. PRIVATE
  // =================================================================

  private _createEmptyForm(): FormDefinition {
    const firstPageId = `page_${uuidv4()}`;
    return {
      id: `form_${uuidv4()}`,
      title: 'My New Form',
      workspaceId: 'default',
      pages: [{ id: firstPageId, title: 'Start', blockIds: [] }],
      blocks: {},
      settings: {
        showProgressBar: true,
      },
    };
  }
}
