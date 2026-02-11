import { Component, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FormStoreService } from '../../core/services/form-store.service';
import { BlockPropertiesComponent } from './block-properties/block-properties';
import { PagePropertiesComponent } from './page-properties/page-properties';

@Component({
  selector: 'app-property-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatIconModule, BlockPropertiesComponent, PagePropertiesComponent],
  templateUrl: './property-panel.html',
  styleUrl: './property-panel.scss',
})
export class PropertyPanelComponent {
  protected readonly _store = inject(FormStoreService);

  /**
   * Derived state: determines which property view to show. [cite: 38, 41, 42]
   */
  protected readonly activeBlock = computed(() => {
    const id = this._store.activeBlockId();
    return id ? this._store.blocksMap()[id] : null;
  });

  protected readonly activePage = computed(() => this._store.activePage());
}
