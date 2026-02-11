import { 
  Component, 
  ElementRef, 
  ViewChild, 
  model, 
  signal,
  ChangeDetectionStrategy 
} from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-inline-edit',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  templateUrl: './inline-edit.html',
  styleUrl: './inline-edit.scss'
})
export class InlineEdit {
  // ============================================
  // INPUTS / OUTPUTS (Signals)
  // ============================================
  // 'model' creates both [value] input and (valueChange) output
  readonly value = model.required<string>(); 
  
  // Standard inputs for styling/config
  readonly placeholder = signal<string>('Type here...');
  
  // ============================================
  // STATE
  // ============================================
  protected readonly isEditing = signal<boolean>(false);

  @ViewChild('inputRef') private _inputRef?: ElementRef<HTMLInputElement>;

  // ============================================
  // ACTIONS
  // ============================================
  
  enableEdit(event: Event): void {
    event.stopPropagation();
    this.isEditing.set(true);
    
    // Focus after render cycle
    setTimeout(() => {
      this._inputRef?.nativeElement.focus();
    }, 0);
  }

  save(event: Event): void {
    event.stopPropagation();
    this.isEditing.set(false);
    // The model update happens automatically via [(ngModel)] in template
  }

  cancel(event: Event): void {
    event.stopPropagation();
    this.isEditing.set(false);
    // Optional: Reset value if needed, but for now we keep simple
  }
}