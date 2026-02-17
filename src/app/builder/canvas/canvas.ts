import { Component, inject, ChangeDetectionStrategy, viewChildren, ElementRef, effect } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';

import { FormStoreService } from '../../core/services/form-store.service';
import { InlineEdit } from '../shared/inline-edit/inline-edit';
import { isBlockRequired } from '../../core/models/form.guards';
import { isInputType, isDateTimeType, isSelectionType } from '../../core/models/block-type.utils';
import { BlockType } from '../../core/models/form.schema';
import { BlockPickerModal } from '../timeline/block-picker-modal/block-picker-modal';
import { ConfirmDialog } from '../shared/confirm-dialog/confirm-dialog';
import { take } from 'rxjs';

// Block renderers
import { InputBlockPreview } from './block-renderers/input-block-preview/input-block-preview';
import { DateTimeBlockPreview } from './block-renderers/date-time-block-preview/date-time-block-preview';
import { SelectionBlockPreview } from './block-renderers/selection-block-preview/selection-block-preview';
import { FileBlockPreview } from './block-renderers/file-block-preview/file-block-preview';
import { NotificationBlockPreview } from './block-renderers/notification-block-preview/notification-block-preview';

@Component({
  selector: 'app-canvas',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    InlineEdit,
    InputBlockPreview,
    DateTimeBlockPreview,
    SelectionBlockPreview,
    FileBlockPreview,
    NotificationBlockPreview,
  ],
  templateUrl: './canvas.html',
  styleUrl: './canvas.scss',
})
export class Canvas {
  private readonly _store = inject(FormStoreService);
  private readonly _dialog = inject(MatDialog);

  // Readonly signals from store
  readonly activePage = this._store.activePage;
  readonly blocks = this._store.activePageBlocks;
  readonly activeBlockId = this._store.activeBlockId;

  /** Template refs for each block card — aligned with blocks() by index */
  private readonly _blockCards = viewChildren<ElementRef<HTMLElement>>('blockCard');

  constructor() {
    effect(() => {
      const blockId = this.activeBlockId();
      if (!blockId) return;

      const blocks = this.blocks();
      const cards = this._blockCards();
      const index = blocks.findIndex((b) => b.id === blockId);
      if (index < 0 || index >= cards.length) return;

      cards[index].nativeElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  // Template helpers — delegate to utility functions
  protected readonly isInput = isInputType;
  protected readonly isDateTime = isDateTimeType;
  protected readonly isSelection = isSelectionType;
  protected readonly isRequired = isBlockRequired;

  // Actions

  /** Selects a block in the store, activating the property panel for it. */
  selectBlock(blockId: string): void {
    this._store.selectBlock(blockId);
  }

  /** Opens a confirmation dialog and deletes the block if confirmed. */
  deleteBlock(blockId: string, event: Event): void {
    event.stopPropagation();
    const currentPage = this.activePage();
    if (!currentPage) return;

    const block = this._store.blocksMap()[blockId];
    const label = block?.content.label ?? 'this block';

    this._dialog
      .open(ConfirmDialog, {
        width: '400px',
        autoFocus: false,
        data: {
          title: 'Delete Block',
          message: `Are you sure you want to delete "${label}"?`,
        },
      })
      .afterClosed()
      .pipe(take(1))
      .subscribe((confirmed) => {
        if (confirmed) {
          this._store.deleteBlock(blockId, currentPage.id);
        }
      });
  }

  /** Persists a block's label change from inline editing. */
  updateBlockLabel(blockId: string, newLabel: string): void {
    this._store.updateBlockContent(blockId, { label: newLabel });
  }

  /** Opens the block picker modal and adds the selected block type to the active page. */
  onAddBlock(event: Event): void {
    event.stopPropagation();
    const dialogRef = this._dialog.open(BlockPickerModal, {
      width: '700px',
      panelClass: 'custom-dialog-container',
      autoFocus: false,
    });

    dialogRef
      .afterClosed()
      .pipe(take(1))
      .subscribe((type: BlockType) => {
        if (type) {
          this._store.addBlock(this.activePage()!.id, type);
        }
      });
  }
}
