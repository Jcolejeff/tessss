import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { FormStoreService } from '../../core/services/form-store.service';
import { InlineEdit } from '../shared/inline-edit/inline-edit';
import { isBlockRequired, isSelectionBlock } from '../../core/models/form.guards';
import {
  FormBlock,
  InputProperties,
  WelcomeScreenProperties,
  SelectionProperties,
} from '../../core/models/form.schema';

@Component({
  selector: 'app-canvas',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, InlineEdit],
  templateUrl: './canvas.html',
  styleUrl: './canvas.scss',
})
export class Canvas {
  private readonly _store = inject(FormStoreService);

  // State Signals
  readonly activePage = this._store.activePage;
  readonly blocks = this._store.activePageBlocks;
  readonly activeBlockId = this._store.activeBlockId;

  // Actions
  selectBlock(blockId: string): void {
    this._store.activeBlockId.set(blockId);
  }

  deleteBlock(blockId: string, event: Event): void {
    event.stopPropagation();
    const currentPage = this.activePage();
    if (currentPage) {
      this._store.deleteBlock(blockId, currentPage.id);
    }
  }

  updateBlockLabel(blockId: string, newLabel: string): void {
    const block = this._store.blocksMap()[blockId];
    if (block) {
      this._store.updateBlock(blockId, {
        content: { ...block.content, label: newLabel },
      });
    }
  }

  // Template Helpers (Preventing 'any' and naming collisions)
  protected readonly isSelection = isSelectionBlock;
  protected readonly isRequired = isBlockRequired;

  getInputProps(block: FormBlock): InputProperties {
    return block.properties as InputProperties;
  }

  getWelcomeProps(block: FormBlock): WelcomeScreenProperties {
    return block.properties as WelcomeScreenProperties;
  }

  getSelectionProps(block: FormBlock): SelectionProperties {
    return block.properties as SelectionProperties;
  }
}
