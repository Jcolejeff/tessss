import { Observable } from 'rxjs';

/**
 * Lightweight form summary for list views.
 * Avoids transferring the full blocks map when only metadata is needed.
 */
export interface FormSummary {
  readonly id: string;
  readonly title: string;
  readonly workspaceId: string;
  readonly pageCount: number;
  readonly blockCount: number;
}

/**
 * Collection interface for managing a list of form summaries.
 * Follows the Collection Service pattern from the layered architecture.
 */
export interface IFormCollection {
  readonly list: FormSummary[];
  refresh$(): Observable<FormSummary[]>;
}
