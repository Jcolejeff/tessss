import { Injectable, computed, inject } from '@angular/core';
import { FormStoreService } from './form-store.service';
import { Page, PageLogicRouter } from '../models/form.schema';

// =================================================================
// TYPES
// =================================================================

export interface LogicEdge {
  readonly fromPageId: string;
  readonly toPageId: string;
  readonly label: string;
  readonly type: 'rule' | 'fallback' | 'sequential';
}

export interface LogicValidationResult {
  readonly valid: boolean;
  readonly cycles: readonly string[][];
  readonly warnings: readonly string[];
}

// =================================================================
// SERVICE
// =================================================================

@Injectable({
  providedIn: 'root',
})
export class LogicValidatorService {
  private readonly _store = inject(FormStoreService);

  /**
   * Computed signal: all edges in the page graph.
   * Includes rule-based, fallback, and sequential (implicit) edges.
   */
  readonly edges = computed<LogicEdge[]>(() => {
    const pages = this._store.pages();
    const edges: LogicEdge[] = [];

    pages.forEach((page, index) => {
      const nextPage = pages[index + 1];

      if (page.logic) {
        // Rule-based edges
        for (const rule of page.logic.rules) {
          if (rule.action.type === 'go_to_page') {
            edges.push({
              fromPageId: page.id,
              toPageId: rule.action.destinationPageId,
              label: 'Condition',
              type: 'rule',
            });
          }
        }

        // Fallback edge
        if (page.logic.fallbackPageId) {
          edges.push({
            fromPageId: page.id,
            toPageId: page.logic.fallbackPageId,
            label: 'Default',
            type: 'fallback',
          });
        } else if (nextPage) {
          edges.push({
            fromPageId: page.id,
            toPageId: nextPage.id,
            label: 'Next',
            type: 'sequential',
          });
        }
      } else if (nextPage) {
        // No logic — sequential flow
        edges.push({
          fromPageId: page.id,
          toPageId: nextPage.id,
          label: 'Next',
          type: 'sequential',
        });
      }
    });

    return edges;
  });

  /**
   * Computed signal: validates the entire page graph for infinite loops.
   */
  readonly validation = computed<LogicValidationResult>(() => {
    const pages = this._store.pages();
    const edges = this.edges();
    const cycles = this._detectCycles(pages, edges);
    const warnings: string[] = [];

    // Check for unreachable pages (no incoming edges except the first page)
    const reachable = new Set<string>();
    if (pages.length > 0) {
      reachable.add(pages[0].id);
    }
    for (const edge of edges) {
      reachable.add(edge.toPageId);
    }
    for (const page of pages) {
      if (!reachable.has(page.id)) {
        warnings.push(`"${page.title}" is unreachable — no page leads to it.`);
      }
    }

    return {
      valid: cycles.length === 0,
      cycles,
      warnings,
    };
  });

  // =================================================================
  // CYCLE DETECTION (DFS-based)
  // =================================================================

  /**
   * Detects cycles in the page graph using iterative DFS with coloring.
   * Returns an array of cycles, where each cycle is an array of page IDs.
   */
  private _detectCycles(pages: readonly Page[], edges: readonly LogicEdge[]): string[][] {
    // Build adjacency list
    const adjacency = new Map<string, string[]>();
    for (const page of pages) {
      adjacency.set(page.id, []);
    }
    for (const edge of edges) {
      adjacency.get(edge.fromPageId)?.push(edge.toPageId);
    }

    const WHITE = 0; // Not visited
    const GRAY = 1;  // In current DFS path
    const BLACK = 2; // Fully processed

    const color = new Map<string, number>();
    const parent = new Map<string, string | null>();
    const cycles: string[][] = [];

    for (const page of pages) {
      color.set(page.id, WHITE);
    }

    for (const page of pages) {
      if (color.get(page.id) === WHITE) {
        // Iterative DFS
        const stack: string[] = [page.id];
        parent.set(page.id, null);

        while (stack.length > 0) {
          const nodeId = stack[stack.length - 1];
          const nodeColor = color.get(nodeId)!;

          if (nodeColor === WHITE) {
            color.set(nodeId, GRAY);
            const neighbors = adjacency.get(nodeId) ?? [];

            for (const neighbor of neighbors) {
              const neighborColor = color.get(neighbor);

              if (neighborColor === WHITE) {
                parent.set(neighbor, nodeId);
                stack.push(neighbor);
              } else if (neighborColor === GRAY) {
                // Found a cycle — trace it back
                const cycle: string[] = [neighbor];
                let current = nodeId;
                while (current !== neighbor) {
                  cycle.unshift(current);
                  current = parent.get(current)!;
                }
                cycle.unshift(neighbor);
                cycles.push(cycle);
              }
            }
          } else {
            stack.pop();
            color.set(nodeId, BLACK);
          }
        }
      }
    }

    return cycles;
  }
}
