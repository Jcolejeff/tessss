import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { BlockContent, BlockProperties, BlockType, PageLogicRouter } from '../../core/models/form.schema';
import { FormStoreService } from '../../core/services/form-store.service';
import { BlockPropertiesComponent } from './block-properties/block-properties';
import { PagePropertiesComponent } from './page-properties/page-properties';

@Component({
  selector: 'app-property-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule, BlockPropertiesComponent, PagePropertiesComponent],
  templateUrl: './property-panel.html',
  styleUrl: './property-panel.scss',
})
export class PropertyPanelComponent {
  private readonly _store = inject(FormStoreService);

  // ============================================
  // STORE ACCESSORS
  // ============================================
  protected readonly activeBlock = this._store.activeBlock;
  protected readonly activePage = this._store.activePage;
  protected readonly pages = this._store.pages;
  protected readonly blocksMap = this._store.blocksMap;

  // ============================================
  // BLOCK EVENT HANDLERS
  // ============================================
  protected onBlockContentChanged(blockId: string, content: Partial<BlockContent>): void {
    this._store.updateBlockContent(blockId, content);
  }

  protected onBlockPropertiesChanged(blockId: string, properties: Partial<BlockProperties>): void {
    this._store.updateBlockProperties(blockId, properties);
  }

  protected onBlockTypeChanged(blockId: string, newType: BlockType): void {
    this._store.changeBlockType(blockId, newType);
  }

  // ============================================
  // PAGE EVENT HANDLERS
  // ============================================
  protected onPageTitleChanged(pageId: string, title: string): void {
    this._store.updatePage(pageId, { title });
  }

  protected onPageLogicChanged(pageId: string, logic: PageLogicRouter | undefined): void {
    this._store.updatePageLogic(pageId, logic);
  }
}
