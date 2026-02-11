import { Injectable, computed, signal, inject } from '@angular/core';
import { v4 as uuidv4 } from 'uuid';
import { cloneDeep } from 'lodash-es';
import { 
  FormDefinition, 
  Page, 
  FormBlock, 
  BlockType
} from '../models/form.schema';
import { BlockFactoryService } from './block-factory.service';

@Injectable({
  providedIn: 'root',
})
export class FormStoreService {
  private _blockFactory = inject(BlockFactoryService);

  // =================================================================
  // 1. STATE SIGNALS
  // =================================================================
  readonly form = signal<FormDefinition>(this._createEmptyForm());
  readonly activePageId = signal<string | null>(null);
  readonly activeBlockId = signal<string | null>(null);

  // =================================================================
  // 2. COMPUTED SIGNALS
  // =================================================================
  readonly blocksMap = computed(() => this.form().blocks);
  readonly pages = computed(() => this.form().pages);

  readonly activePage = computed(() => {
    const pageId = this.activePageId();
    return this.pages().find((p) => p.id === pageId) || null;
  });

  readonly activePageBlocks = computed(() => {
    const page = this.activePage();
    const blocks = this.blocksMap();
    if (!page) return [];
    return page.blockIds.map((id) => blocks[id]).filter((b): b is FormBlock => !!b);
  });

  // =================================================================
  // 3. ACTIONS
  // =================================================================

  addPage() {
    const newPage: Page = {
      id: `page_${uuidv4()}`,
      title: 'New Step',
      blockIds: [],
    };
    this.form.update((current) => ({
      ...current,
      pages: [...current.pages, newPage],
    }));
    this.activePageId.set(newPage.id);
    this.activeBlockId.set(null);
  }

  addBlock(pageId: string, type: BlockType): void {
    const newBlock = this._blockFactory.createBlock(type, pageId);

    this.form.update((current) => ({
      ...current,
      blocks: { ...current.blocks, [newBlock.id]: newBlock },
      pages: current.pages.map((p) =>
        p.id === pageId ? { ...p, blockIds: [...p.blockIds, newBlock.id] } : p,
      ),
    }));

    this.activeBlockId.set(newBlock.id);
  }

  updateBlock(blockId: string, changes: Partial<FormBlock>) {
    this.form.update((current) => {
      if (!current.blocks[blockId]) return current;
      return {
        ...current,
        blocks: {
          ...current.blocks,
          [blockId]: { ...current.blocks[blockId], ...changes },
        },
      };
    });
  }

  reorderPages(newIndex: number, previousIndex: number) {
    this.form.update((current) => {
      const pages = [...current.pages];
      const [movedPage] = pages.splice(previousIndex, 1);
      pages.splice(newIndex, 0, movedPage);
      return { ...current, pages };
    });
  }

  /**
   * ✅ FIXED: Uses immutable array patterns to satisfy 'readonly blockIds'
   */
  moveBlock(previousPageId: string, targetPageId: string, previousIndex: number, newIndex: number) {
    this.form.update((current) => {
      const sourcePage = current.pages.find((p) => p.id === previousPageId);
      const targetPage = current.pages.find((p) => p.id === targetPageId);

      if (!sourcePage || !targetPage) return current;

      const movedBlockId = sourcePage.blockIds[previousIndex];

      // Replace pages with new versions containing new blockId arrays
      const updatedPages = current.pages.map((page) => {
        if (page.id === previousPageId && page.id === targetPageId) {
          // Internal reorder in the same page
          const newIds = [...page.blockIds];
          const [id] = newIds.splice(previousIndex, 1);
          newIds.splice(newIndex, 0, id);
          return { ...page, blockIds: newIds };
        }

        if (page.id === previousPageId) {
          // Remove from source page
          return { ...page, blockIds: page.blockIds.filter((_, i) => i !== previousIndex) };
        }

        if (page.id === targetPageId) {
          // Insert into target page
          const newIds = [...page.blockIds];
          newIds.splice(newIndex, 0, movedBlockId);
          return { ...page, blockIds: newIds };
        }

        return page;
      });

      // Update parentPageId reference in the block itself if moved across pages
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

  /**
   * ✅ FIXED: Uses filter() to avoid mutating blockIds array
   */
  deleteBlock(blockId: string, pageId: string) {
    this.form.update((current) => {
      const { [blockId]: removed, ...remainingBlocks } = current.blocks;

      const updatedPages = current.pages.map((p) => {
        if (p.id === pageId) {
          return { ...p, blockIds: p.blockIds.filter((id) => id !== blockId) };
        }
        return p;
      });

      return { ...current, blocks: remainingBlocks, pages: updatedPages };
    });

    if (this.activeBlockId() === blockId) {
      this.activeBlockId.set(null);
    }
  }

  updatePage(pageId: string, changes: Partial<Page>): void {
    this.form.update((current) => ({
      ...current,
      pages: current.pages.map((p) => (p.id === pageId ? { ...p, ...changes } : p)),
    }));
  }

  changeBlockType(blockId: string, newType: BlockType): void {
    this.form.update((current) => {
      const oldBlock = current.blocks[blockId];
      if (!oldBlock) return current;

      const template = this._blockFactory.createBlock(newType, oldBlock.parentPageId);
      const updatedBlock: FormBlock = {
        ...oldBlock,
        type: newType,
        properties: { ...template.properties, required: oldBlock.properties.required } as any,
      };

      return { ...current, blocks: { ...current.blocks, [blockId]: updatedBlock } };
    });
  }

  private _createEmptyForm(): FormDefinition {
    const firstPageId = `page_${uuidv4()}`;
    return {
      id: `form_${uuidv4()}`,
      title: 'My New Form',
      workspaceId: 'default',
      pages: [{ id: firstPageId, title: 'Start', blockIds: [] }],
      blocks: {},
      variables: [],
      settings: {
        showProgressBar: true,
        showNavigationArrows: true,
        allowKeyboardNavigation: false,
      },
    };
  }
}