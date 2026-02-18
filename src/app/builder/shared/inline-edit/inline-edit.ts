import {
  Component,
  viewChild,
  ElementRef,
  model,
  signal,
  inject,
  Injector,
  afterNextRender,
  ChangeDetectionStrategy,
} from '@angular/core';

@Component({
  selector: 'app-inline-edit',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './inline-edit.html',
  styleUrl: './inline-edit.scss',
})
export class InlineEdit {
  private readonly _injector = inject(Injector);
  readonly value = model.required<string>();
  readonly placeholder = signal<string>('Type here...');
  protected readonly isEditing = signal<boolean>(false);

  enableEdit(event: Event): void {
    event.stopPropagation();
    this.isEditing.set(true);
  }

  save(event: Event): void {
    event.stopPropagation();
    this.isEditing.set(false);
  }

  cancel(event: Event): void {
    event.stopPropagation();
    this.isEditing.set(false);
  }
}
