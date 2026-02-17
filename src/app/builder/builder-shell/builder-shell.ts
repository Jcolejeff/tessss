import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { take } from 'rxjs';

import { Timeline } from '../timeline/timeline';
import { Canvas } from '../canvas/canvas';
import { PropertyPanelComponent } from '../property-panel/property-panel';
import { FormStoreService } from '../../core/services/form-store.service';
import { FormSettingsModal } from '../form-settings-modal/form-settings-modal';
import { BranchingOverviewComponent } from '../branching-overview/branching-overview';
import { FormSettings } from '../../core/models/form.schema';

@Component({
  selector: 'app-builder-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './builder-shell.html',
  styleUrl: './builder-shell.scss',
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    Timeline,
    Canvas,
    PropertyPanelComponent,
  ],
})
export class BuilderShell {
  private readonly _store = inject(FormStoreService);
  private readonly _dialog = inject(MatDialog);

  readonly form = this._store.form;
  readonly saveStatus = this._store.saveStatus;

  openBranchingOverview(): void {
    this._dialog.open(BranchingOverviewComponent, {
      width: '560px',
      maxHeight: '80vh',
      autoFocus: false,
    });
  }

  openSettings(): void {
    const dialogRef = this._dialog.open(FormSettingsModal, {
      width: '500px',
      data: {
        settings: this._store.settings(),
        title: this._store.form().title,
      },
      autoFocus: false,
    });

    dialogRef
      .afterClosed()
      .pipe(take(1))
      .subscribe((result: { settings: FormSettings; title: string } | undefined) => {
        if (result) {
          this._store.updateSettings(result.settings);
          this._store.updateTitle(result.title);
        }
      });
  }
}
