import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, CdkDropList, CdkDrag } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';

import { FormStoreService } from '../../core/services/form-store.service';
import { BlockType, FormBlock, Page } from '../../core/models/form.schema';
import { getBlockIcon } from '../../core/registry/block-icons.registry'; // Direct Import
import { BlockPickerModal } from './block-picker-modal/block-picker-modal';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [CommonModule, CdkDropList, CdkDrag, MatButtonModule, MatIconModule, MatExpansionModule],
  templateUrl: './timeline.html',
  styleUrl: './timeline.scss',
})
export class Timeline {
  private readonly _store = inject(FormStoreService);
  private readonly _dialog = inject(MatDialog);

  // Signals
  readonly pages = this._store.pages;
  readonly blocksMap = this._store.blocksMap;
  readonly activePageId = this._store.activePageId;
  readonly activeBlockId = this._store.activeBlockId;

  // Computed
  readonly allPageIds = computed(() => this.pages().map((p) => p.id));

  // Helpers
  getBlocksForPage(blockIds: string[]): FormBlock[] {
    const map = this.blocksMap();
    return blockIds.map((id) => map[id]).filter((b) => !!b);
  }

  // --- ACTIONS ---

  selectPage(pageId: string, event: Event): void {
    event.stopPropagation();
    this._store.activePageId.set(pageId);
    this._store.activeBlockId.set(null);
  }

  selectBlock(blockId: string, pageId: string, event: Event): void {
    event.stopPropagation();
    this._store.activePageId.set(pageId);
    this._store.activeBlockId.set(blockId);
  }

  onAddPage(): void {
    this._store.addPage();
  }

  onAddBlock(pageId: string, event: Event): void {
    const dialogRef = this._dialog.open(BlockPickerModal, {
      width: '500px',
      panelClass: 'custom-dialog-container',
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((type: BlockType | undefined) => {
      if (type) {
        this._store.addBlock(pageId, type);
      }
    });
  }

  // --- DRAG & DROP ---

  dropPage(event: CdkDragDrop<Page[]>): void {
    if (event.previousContainer === event.container) {
      this._store.reorderPages(event.currentIndex, event.previousIndex);
    }
  }

  dropBlock(event: CdkDragDrop<string[]>, targetPageId: string): void {
    const previousPageId = event.previousContainer.id;
    this._store.moveBlock(previousPageId, targetPageId, event.previousIndex, event.currentIndex);
  }

  // --- ICON HELPER ---

  getIconForType(type: any): string {
    return getBlockIcon(type); // Pure function call
  }
}
