import {
  Component,
  input,
  output,
  inject,
  ChangeDetectionStrategy,
  linkedSignal,
  computed,
} from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { take } from 'rxjs';

import { FormBlock, Page, PageLogicRouter } from '../../../core/models/form.schema';
import {
  PageLogicEditorComponent,
  PageLogicEditorData,
} from '../../page-logic-editor/page-logic-editor';

@Component({
  selector: 'app-page-properties',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatFormFieldModule, MatInputModule, MatDividerModule, MatIconModule, MatButtonModule],
  templateUrl: './page-properties.html',
  styleUrl: './page-properties.scss',
})
export class PagePropertiesComponent {
  // ============================================
  // INPUTS
  // ============================================
  readonly page = input.required<Page>();
  readonly blocks = input.required<Record<string, FormBlock>>();
  readonly pages = input.required<readonly Page[]>();

  // ============================================
  // OUTPUTS
  // ============================================
  readonly titleChanged = output<string>();
  readonly logicChanged = output<PageLogicRouter | undefined>();

  private readonly _dialog = inject(MatDialog);

  // ============================================
  // STATE
  // ============================================

  /** Derived from the page input, locally editable. */
  protected readonly title = linkedSignal(() => this.page().title);

  /** Number of logic rules on this page */
  protected readonly ruleCount = computed(() => this.page().logic?.rules?.length ?? 0);

  // ============================================
  // ACTIONS
  // ============================================
  onTitleChange(value: string): void {
    this.title.set(value);
    this.titleChanged.emit(value);
  }

  /**
   * Opens the Page Logic Editor modal with the current page's logic,
   * available blocks, and destination pages.
   */
  protected openLogicEditor(): void {
    const data: PageLogicEditorData = {
      logic: this.page().logic,
      blocks: this.blocks(),
      pages: this.pages(),
      currentPageId: this.page().id,
    };

    const dialogRef = this._dialog.open(PageLogicEditorComponent, {
      width: '600px',
      maxHeight: '80vh',
      data,
      autoFocus: false,
    });

    dialogRef
      .afterClosed()
      .pipe(take(1))
      .subscribe((result: PageLogicRouter | undefined) => {
        if (!result) return;

        // If the user saved with zero rules and no fallback, clear logic entirely
        const logic = result.rules.length > 0 || result.fallbackPageId ? result : undefined;
        this.logicChanged.emit(logic);
      });
  }
}
