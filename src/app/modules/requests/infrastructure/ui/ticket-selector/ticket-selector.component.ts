import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { TopbarComponent } from '../../../../../shared/components/topbar/topbar.component';
import { IconPipe } from '../../../../../shared/pipes/icon.pipe';

const TICKET_TYPES = [
  {
    id: 'solicitud',
    icon: 'zap',
    label: 'Pase a producción',
    desc: 'Documenta y gestiona el despliegue de cambios a producción con validaciones ITIL, matriz RACI y aprobaciones.',
    color: 'var(--accent)',
    tag: 'Gestión de cambios',
  },
  {
    id: 'incidencia',
    icon: 'bug',
    label: 'Incidencia',
    desc: 'Registra y escala un incidente de servicio. Clasifica la severidad, asigna responsables y rastrea la resolución.',
    color: 'var(--st-blocked)',
    tag: 'Gestión de incidentes',
  },
  {
    id: 'aprovisionamiento',
    icon: 'sparkles',
    label: 'Aprovisionamiento',
    desc: 'Solicita recursos tecnológicos, accesos, licencias de software o equipos para un usuario, equipo o proyecto.',
    color: '#7c3aed',
    tag: 'Gestión de recursos',
  },
] as const;

@Component({
  selector: 'app-ticket-selector',
  standalone: true,
  imports: [TopbarComponent, IconPipe],
  template: `
    <app-topbar />

    <div class="selector-wrap fade-in">
      <div class="selector-container">
        <div class="selector-head">
          <p class="eyebrow">Nuevo ticket</p>
          <h1 class="page-title">¿Qué necesitas registrar?</h1>
          <p class="page-sub">
            Selecciona la categoría de tu solicitud. Cada tipo cuenta con su propio
            formulario y flujo de aprobación.
          </p>
        </div>

        <div class="ticket-type-grid">
          @for (type of ticketTypes; track type.id) {
            <button
              type="button"
              class="ticket-card"
              [style.--tc]="type.color"
              (click)="navigate(type.id)">
              <div class="ticket-card__top">
                <span class="ticket-card__icon">
                  <span [innerHTML]="type.icon | icon:22"></span>
                </span>
                <span class="ticket-card__tag">{{ type.tag }}</span>
              </div>
              <div class="ticket-card__title">{{ type.label }}</div>
              <div class="ticket-card__desc">{{ type.desc }}</div>
              <div class="ticket-card__cta">
                <span>Crear ticket</span>
                <span [innerHTML]="'arrowRight' | icon:16"></span>
              </div>
            </button>
          }
        </div>
      </div>
    </div>
  `,
})
export class TicketSelectorComponent {
  readonly ticketTypes = TICKET_TYPES;

  constructor(private readonly router: Router) {}

  navigate(id: string): void {
    this.router.navigate(['/' + id]);
  }
}
