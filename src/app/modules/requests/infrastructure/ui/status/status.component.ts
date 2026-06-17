import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { RequestModel, RequestStatus } from '../../../domain/request.model';
import { RequestsService } from '../../../application/requests.service';
import { TopbarComponent } from '../../../../../shared/components/topbar/topbar.component';
import { IconPipe } from '../../../../../shared/pipes/icon.pipe';

const STATUS_LABELS: Record<RequestStatus, string> = {
  PENDING: 'Pendiente',
  IN_PROGRESS: 'En progreso',
  RESOLVED: 'Resuelto',
  CLOSED: 'Cerrado',
};

const STATUS_COLORS: Record<RequestStatus, string> = {
  PENDING: 'var(--st-todo)',
  IN_PROGRESS: 'var(--st-progress)',
  RESOLVED: 'var(--st-done)',
  CLOSED: 'var(--st-discarded)',
};

@Component({
  selector: 'app-status',
  standalone: true,
  imports: [FormsModule, DatePipe, TopbarComponent, IconPipe],
  templateUrl: './status.component.html',
  styleUrl: './status.component.scss',
})
export class StatusComponent {
  private readonly requestsService = inject(RequestsService);

  requestId = '';
  readonly request = signal<RequestModel | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  search() {
    if (!this.requestId.trim()) return;
    this.loading.set(true);
    this.error.set(null);
    this.request.set(null);

    this.requestsService.getRequest(this.requestId.trim()).subscribe({
      next: (r) => {
        this.request.set(r);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se encontró una solicitud con ese ID.');
        this.loading.set(false);
      },
    });
  }

  statusLabel(status: RequestStatus): string {
    return STATUS_LABELS[status] ?? status;
  }

  statusColor(status: RequestStatus): string {
    return STATUS_COLORS[status] ?? 'var(--text-3)';
  }
}
