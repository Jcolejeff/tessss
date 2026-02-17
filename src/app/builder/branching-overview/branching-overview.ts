import {
  Component,
  ChangeDetectionStrategy,
  inject,
  computed,
} from '@angular/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

import { FormStoreService } from '../../core/services/form-store.service';
import { LogicValidatorService, LogicEdge } from '../../core/services/logic-validator.service';

@Component({
  selector: 'app-branching-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, MatButtonModule, MatIconModule, MatTooltipModule],
  templateUrl: './branching-overview.html',
  styleUrl: './branching-overview.scss',
})
export class BranchingOverviewComponent {
  private readonly _store = inject(FormStoreService);
  private readonly _validator = inject(LogicValidatorService);

  protected readonly pages = this._store.pages;
  protected readonly edges = this._validator.edges;
  protected readonly validation = this._validator.validation;

  /** Map of pageId → list of outgoing edges for display */
  protected readonly pageEdgeMap = computed(() => {
    const edges = this.edges();
    const map = new Map<string, LogicEdge[]>();
    for (const edge of edges) {
      const list = map.get(edge.fromPageId) ?? [];
      list.push(edge);
      map.set(edge.fromPageId, list);
    }
    return map;
  });

  /** Pages involved in cycles (for highlighting) */
  protected readonly cyclePageIds = computed(() => {
    const cycles = this.validation().cycles;
    const ids = new Set<string>();
    for (const cycle of cycles) {
      cycle.forEach((id) => ids.add(id));
    }
    return ids;
  });

  /** Map of pageId → page title */
  protected readonly pageTitleMap = computed(() => {
    const map = new Map<string, string>();
    for (const page of this.pages()) {
      map.set(page.id, page.title ?? 'Untitled');
    }
    return map;
  });

  protected getPageTitle(pageId: string): string {
    return this.pageTitleMap().get(pageId) ?? 'Unknown';
  }

  protected isInCycle(pageId: string): boolean {
    return this.cyclePageIds().has(pageId);
  }

  protected hasLogic(pageId: string): boolean {
    const edges = this.pageEdgeMap().get(pageId);
    return edges?.some((e) => e.type === 'rule') ?? false;
  }

  protected getEdgesForPage(pageId: string): LogicEdge[] {
    return this.pageEdgeMap().get(pageId) ?? [];
  }
}
