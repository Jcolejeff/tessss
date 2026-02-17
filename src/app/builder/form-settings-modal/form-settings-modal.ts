import { Component, inject, ChangeDetectionStrategy, linkedSignal } from '@angular/core';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormSettings } from '../../core/models/form.schema';

import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-form-settings-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatDialogModule,
    MatSlideToggleModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatInputModule,
    MatFormFieldModule,
  ],
  templateUrl: './form-settings-modal.html',
  styleUrl: './form-settings-modal.scss',
})
export class FormSettingsModal {
  private readonly _dialogRef = inject(MatDialogRef<FormSettingsModal>);
  private readonly _data = inject<{ settings: FormSettings; title: string }>(MAT_DIALOG_DATA);

  protected readonly title = linkedSignal(() => this._data.title);
  protected readonly showProgressBar = linkedSignal(() => this._data.settings.showProgressBar);

  /** Typed handler for the title input change. */
  protected onTitleInput(event: Event): void {
    this.title.set((event.target as HTMLInputElement).value);
  }

  save(): void {
    const result = {
      title: this.title(),
      settings: {
        showProgressBar: this.showProgressBar(),
      },
    };
    this._dialogRef.close(result);
  }

  cancel(): void {
    this._dialogRef.close();
  }
}
