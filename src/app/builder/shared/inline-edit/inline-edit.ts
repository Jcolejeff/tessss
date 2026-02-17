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

  // ============================================
  // INPUTS / OUTPUTS (Signals)
  // ============================================
  readonly value = model.required<string>();
  readonly placeholder = signal<string>('Type here...');

  // ============================================
  // STATE
  // ============================================
  protected readonly isEditing = signal<boolean>(false);

  /** Signal-based view query — replaces @ViewChild decorator. */
  private readonly _inputRef = viewChild<ElementRef<HTMLInputElement>>('inputRef');

  // ============================================
  // ACTIONS
  // ============================================

  enableEdit(event: Event): void {
    event.stopPropagation();
    this.isEditing.set(true);

    // Focus after next render — replaces setTimeout hack
    afterNextRender(
      () => {
        this._inputRef()?.nativeElement.focus();
      },
      { injector: this._injector },
    );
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
