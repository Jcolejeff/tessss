import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

export interface ConfirmDialogData {
  readonly title: string;
  readonly message: string;
  readonly confirmLabel?: string;
  readonly icon?: string;
}

@Component({
  selector: 'app-confirm-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, MatButtonModule, MatIconModule, MatTooltipModule],
  template: `
    <div class="dialog-title">
      <div>
        <mat-icon>{{ data.icon ?? 'warning' }}</mat-icon>
        <h4>{{ data.title }}</h4>
      </div>
      <button mat-icon-button [mat-dialog-close]="null" matTooltip="Close">
        <mat-icon>close</mat-icon>
        <span class="cdk-visually-hidden">Close</span>
      </button>
    </div>
    <mat-dialog-content>
      <p>{{ data.message }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-flat-button color="warn" [mat-dialog-close]="true">
        {{ data.confirmLabel ?? 'Delete' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    p {
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant);
      margin: 0;
      line-height: 1.5;
    }
  `,
})
export class ConfirmDialog {
  protected readonly data: ConfirmDialogData = inject(MAT_DIALOG_DATA);
}
