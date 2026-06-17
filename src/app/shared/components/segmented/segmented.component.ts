import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface SegmentedOption {
  key: string;
  label: string;
  color?: string;
}

@Component({
  selector: 'app-segmented',
  standalone: true,
  template: `
    <div class="segmented" [class.block]="block">
      @for (opt of options; track opt.key) {
        <button
          type="button"
          class="segmented__opt"
          [class.is-active]="value === opt.key"
          [style.--seg-color]="opt.color ?? 'var(--accent)'"
          (click)="valueChange.emit(opt.key)">
          {{ opt.label }}
        </button>
      }
    </div>
  `,
})
export class SegmentedComponent {
  @Input() options: SegmentedOption[] = [];
  @Input() value = '';
  @Input() block = false;
  @Output() valueChange = new EventEmitter<string>();
}
