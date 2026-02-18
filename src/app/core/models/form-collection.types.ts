import { Observable } from 'rxjs';


export interface FormSummary {
  readonly id: string;
  readonly title: string;
  readonly workspaceId: string;
  readonly pageCount: number;
  readonly blockCount: number;
}

export interface IFormCollection {
  readonly list: FormSummary[];
  refresh$(): Observable<FormSummary[]>;
}
