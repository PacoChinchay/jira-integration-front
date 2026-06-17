import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconPipe } from '../../pipes/icon.pipe';

@Component({
  selector: 'app-tag-input',
  standalone: true,
  imports: [FormsModule, IconPipe],
  template: `
    <div class="tag-input-wrap">
      @for (tag of value; track tag) {
        <span class="tag-chip">
          {{ tag }}
          <button type="button" class="tag-chip__x" (click)="remove(tag)">
            <span [innerHTML]="'x' | icon:12"></span>
          </button>
        </span>
      }
      <input
        class="tag-input__inp"
        [placeholder]="value.length === 0 ? placeholder : ''"
        [(ngModel)]="draft"
        (keydown.enter)="add($event)"
        (keydown.comma)="add($event)">
    </div>
  `,
})
export class TagInputComponent {
  @Input() value: string[] = [];
  @Output() valueChange = new EventEmitter<string[]>();
  @Input() placeholder = 'Agregar y presionar Enter…';

  draft = '';

  add(e: Event): void {
    e.preventDefault();
    const v = this.draft.trim().replace(/,$/, '');
    if (v && !this.value.includes(v)) {
      this.valueChange.emit([...this.value, v]);
    }
    this.draft = '';
  }

  remove(tag: string): void {
    this.valueChange.emit(this.value.filter(t => t !== tag));
  }
}
