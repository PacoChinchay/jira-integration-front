import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { RequestModel } from '../../../domain/request.model';
import { RequestsService } from '../../../application/requests.service';
import { TopbarComponent } from '../../../../../shared/components/topbar/topbar.component';
import { IconPipe } from '../../../../../shared/pipes/icon.pipe';

@Component({
  selector: 'app-confirmation',
  standalone: true,
  imports: [RouterLink, TopbarComponent, IconPipe],
  templateUrl: './confirmation.component.html',
  styleUrl: './confirmation.component.scss',
})
export class ConfirmationComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly requestsService = inject(RequestsService);

  readonly request = signal<RequestModel | null>(null);
  readonly loading = signal(true);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.requestsService.getRequest(id).subscribe({
      next: (r) => {
        this.request.set(r);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
