import { Component, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { CdkDragDrop, CdkDropList, CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatDialog } from '@angular/material/dialog';
import { take } from 'rxjs';

import { FormStoreService } from '../../core/services/form-store.service';
import { BlockType, FormBlock, Page } from '../../core/models/form.schema';
import { BLOCK_DEFINITIONS } from '../../core/registry/block-definition.registry';
import { BlockPickerModal } from './block-picker-modal/block-picker-modal';
import { ConfirmDialog } from '../shared/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-timeline',
  changeDetection: ChangeDetectionStrategy.OnPush,

  imports: [
    CdkDropList,
    CdkDrag,
    CdkDragHandle,
    MatButtonModule,
    MatIconModule,
    MatExpansionModule,
  ],
  templateUrl: './timeline.html',
  styleUrl: './timeline.scss',
})
export class Timeline {
  private readonly _store = inject(FormStoreService);
  private readonly _dialog = inject(MatDialog);
  readonly pages = this._store.pages;
  readonly blocksMap = this._store.blocksMap;
  readonly activePageId = this._store.activePageId;
  readonly activeBlockId = this._store.activeBlockId;
  readonly allPageIds = computed(() => this.pages().map((p) => p.id));

  getBlocksForPage(blockIds: string[]): FormBlock[] {
    const map = this.blocksMap();
    return blockIds.map((id) => map[id]).filter((b) => !!b);
  }

  selectPage(pageId: string, event: Event): void {
    event.stopPropagation();
    this._store.selectPage(pageId);
  }

  selectBlock(blockId: string, _pageId: string, event: Event): void {
    event.stopPropagation();
    this._store.selectBlock(blockId);
  }

  onAddPage(): void {
    this._store.addPage();
  }

  onDeletePage(pageId: string, event: Event): void {
    event.stopPropagation();
    const page = this.pages().find((p) => p.id === pageId);
    const title = page?.title ?? 'this page';

    this._dialog
      .open(ConfirmDialog, {
        width: '400px',
        autoFocus: false,
        data: {
          title: 'Delete Page',
          message: `Are you sure you want to delete "${title}"? All blocks on this page will also be removed.`,
        },
      })
      .afterClosed()
      .pipe(take(1))
      .subscribe((confirmed) => {
        if (confirmed) {
          this._store.deletePage(pageId);
        }
      });
  }

  onAddBlock(pageId: string, event: Event): void {
    event.stopPropagation();
    const dialogRef = this._dialog.open(BlockPickerModal, {
      width: '700px',
      panelClass: 'custom-dialog-container',
      autoFocus: false,
    });

    dialogRef
      .afterClosed()
      .pipe(take(1))
      .subscribe((type: BlockType | undefined) => {
        if (type) {
          this._store.addBlock(pageId, type);
        }
      });
  }

  dropPage(event: CdkDragDrop<Page[]>): void {
    if (event.previousContainer === event.container) {
      this._store.reorderPages(event.currentIndex, event.previousIndex);
    }
  }

  dropBlock(event: CdkDragDrop<string[]>, targetPageId: string): void {
    const previousPageId = event.previousContainer.id;
    this._store.moveBlock(previousPageId, targetPageId, event.previousIndex, event.currentIndex);
  }

  getIconForType(type: BlockType): string {
    return BLOCK_DEFINITIONS[type]?.icon ?? 'widgets';
  }
}
