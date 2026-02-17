import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { v4 as uuidv4 } from 'uuid';
import { FormListService } from '../core/services/form-list.service';

@Component({
  selector: 'app-form-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './form-list.html',
  styleUrl: './form-list.scss',
})
export class FormListComponent {
  private readonly _router = inject(Router);
  private readonly _formList = inject(FormListService);

  readonly forms = this._formList.list;
  readonly loading = this._formList.loading;

  openForm(id: string): void {
    this._router.navigate(['/edit', id]);
  }

  createForm(): void {
    const id = `form_${uuidv4().slice(0, 8)}`;
    this._router.navigate(['/edit', id], { queryParams: { new: true } });
  }
}
