import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RequestsService } from '../../../application/requests.service';
import { TopbarComponent } from '../../../../../shared/components/topbar/topbar.component';
import { IconPipe } from '../../../../../shared/pipes/icon.pipe';
import { SegmentedComponent, SegmentedOption } from '../../../../../shared/components/segmented/segmented.component';
import { PROJECTS, PRIORITIES } from '../../../domain/catalogs';
import { observeSections } from '../../../../../shared/utils/section-observer.util';

// ─── Catálogos ───────────────────────────────────────────────────────────────

const SECTIONS = [
  { id: 'solicitud',   num: '01', label: 'Solicitud',   sub: 'Información de la petición',   icon: 'inbox' },
  { id: 'recurso',     num: '02', label: 'Recurso',     sub: 'Descripción y justificación',  icon: 'sparkles' },
  { id: 'aprobacion',  num: '03', label: 'Aprobación',  sub: 'Autorización del responsable', icon: 'key' },
];

const TIPOS_RECURSO: { key: string; label: string; icon: string }[] = [
  { key: 'usuario',  label: 'Usuario\nnuevo',          icon: 'user' },
  { key: 'acceso',   label: 'Acceso a\nsistema',       icon: 'lock' },
  { key: 'licencia', label: 'Licencia\nsoftware',      icon: 'sparkles' },
  { key: 'nube',     label: 'Recurso\nen nube',        icon: 'sliders' },
  { key: 'hardware', label: 'Equipo /\nHardware',      icon: 'settings' },
  { key: 'certif',   label: 'Certificado\no credencial', icon: 'key' },
  { key: 'vpn',      label: 'VPN /\nAcceso red',       icon: 'link' },
  { key: 'otro',     label: 'Otro',                     icon: 'more' },
];

const NIVEL_ACCESO: SegmentedOption[] = [
  { key: 'lectura',   label: 'Solo lectura',       color: 'var(--pr-baja)' },
  { key: 'escritura', label: 'Lectura / escritura', color: 'var(--pr-media)' },
  { key: 'admin',     label: 'Administrador',       color: 'var(--pr-alta)' },
  { key: 'na',        label: 'No aplica',           color: 'var(--st-discarded)' },
];

const APROBACION_ESTADOS: SegmentedOption[] = [
  { key: 'pendiente', label: 'Pendiente', color: 'var(--st-progress)' },
  { key: 'aprobado',  label: 'Aprobado',  color: 'var(--st-done)' },
  { key: 'rechazado', label: 'Rechazado', color: 'var(--st-blocked)' },
];

// ─── Modelo ──────────────────────────────────────────────────────────────────

interface AprovisionamientoFormModel {
  solicitante: string;
  correoSolicitante: string;
  tipoRecurso: string;
  area: string;
  beneficiario: string;
  descripcion: string;
  justificacion: string;
  nivelAcceso: string;
  cantidad: string;
  fechaRequerida: string;
  prioridad: string;
  aprobador: string;
  estadoAprobacion: string;
  observaciones: string;
}

const REQUIRED: (keyof AprovisionamientoFormModel)[] = [
  'solicitante', 'correoSolicitante', 'tipoRecurso', 'beneficiario', 'descripcion', 'justificacion',
];

function initialForm(): AprovisionamientoFormModel {
  return {
    solicitante: '', correoSolicitante: '',
    tipoRecurso: '', area: '', beneficiario: '',
    descripcion: '', justificacion: '', nivelAcceso: 'na',
    cantidad: '1', fechaRequerida: '', prioridad: '',
    aprobador: '', estadoAprobacion: 'pendiente', observaciones: '',
  };
}

function buildDescription(f: AprovisionamientoFormModel): string {
  const areaLabel = PROJECTS.find(p => p.key === f.area)?.name ?? f.area;
  const tipoLabel = TIPOS_RECURSO.find(t => t.key === f.tipoRecurso)?.label.replace('\n', ' ') ?? f.tipoRecurso;
  const prioLabel = PRIORITIES.find(p => p.key === f.prioridad)?.label ?? f.prioridad;
  const lines: string[] = [];

  lines.push('*SOLICITUD*');
  lines.push(`• Tipo de recurso: ${tipoLabel}`);
  lines.push(`• Solicitante: ${f.solicitante}`);
  lines.push(`• Beneficiario: ${f.beneficiario}`);
  if (areaLabel) lines.push(`• Área / Proyecto: ${areaLabel}`);

  lines.push('\n*RECURSO*');
  lines.push(f.descripcion);
  lines.push('\nJustificación:');
  lines.push(f.justificacion);
  lines.push(`\n• Nivel de acceso: ${f.nivelAcceso}`);
  lines.push(`• Cantidad: ${f.cantidad}`);
  if (f.fechaRequerida) lines.push(`• Fecha requerida: ${f.fechaRequerida}`);
  if (prioLabel) lines.push(`• Prioridad: ${prioLabel}`);

  lines.push('\n*APROBACIÓN*');
  if (f.aprobador) lines.push(`• Aprobador: ${f.aprobador}`);
  lines.push(`• Estado: ${f.estadoAprobacion}`);
  if (f.observaciones) { lines.push('\nObservaciones:'); lines.push(f.observaciones); }

  return lines.join('\n');
}

// ─── Componente ──────────────────────────────────────────────────────────────

@Component({
  selector: 'app-aprovisionamiento-form',
  standalone: true,
  imports: [TopbarComponent, IconPipe, SegmentedComponent, FormsModule],
  templateUrl: './aprovisionamiento-form.component.html',
})
export class AprovisionamientoFormComponent implements OnInit, OnDestroy {
  private readonly requestsService = inject(RequestsService);
  private readonly router = inject(Router);
  private observer: IntersectionObserver | null = null;

  readonly SECTIONS = SECTIONS;
  readonly PROJECTS = PROJECTS;
  readonly PRIORITIES = PRIORITIES;
  readonly TIPOS_RECURSO = TIPOS_RECURSO;
  readonly NIVEL_ACCESO = NIVEL_ACCESO;
  readonly APROBACION_ESTADOS = APROBACION_ESTADOS;

  readonly form = signal<AprovisionamientoFormModel>(initialForm());
  readonly submitted = signal(false);
  readonly activeSection = signal('solicitud');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly sectionDone = computed(() => {
    const f = this.form();
    return {
      solicitud:  !!(f.tipoRecurso && f.solicitante && f.correoSolicitante && f.beneficiario),
      recurso:    !!(f.descripcion.trim() && f.justificacion.trim()),
      aprobacion: f.estadoAprobacion !== 'pendiente',
    } as Record<string, boolean>;
  });

  readonly doneCount = computed(() => Object.values(this.sectionDone()).filter(Boolean).length);

  set<K extends keyof AprovisionamientoFormModel>(key: K, value: AprovisionamientoFormModel[K]): void {
    this.form.update(f => ({ ...f, [key]: value }));
  }

  hasError(key: keyof AprovisionamientoFormModel): boolean {
    if (!this.submitted()) return false;
    return (REQUIRED as string[]).includes(key) && !String(this.form()[key] ?? '').trim();
  }

  jump(id: string): void {
    const el = document.getElementById('apr-' + id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
    this.activeSection.set(id);
  }

  submit(): void {
    this.submitted.set(true);
    const f = this.form();
    const missing = REQUIRED.filter(k => !String(f[k] ?? '').trim());
    if (missing.length) {
      this.jump('solicitud');
      this.error.set(`Faltan ${missing.length} campo(s) obligatorio(s).`);
      return;
    }

    this.error.set(null);
    this.loading.set(true);

    const tipoLabel = TIPOS_RECURSO.find(t => t.key === f.tipoRecurso)?.label.replace('\n', ' ') ?? f.tipoRecurso;
    const subject = `[APR] ${tipoLabel} — ${f.beneficiario}`;

    this.requestsService.submitRequest({
      requesterName:  f.solicitante,
      requesterEmail: f.correoSolicitante,
      subject,
      description: buildDescription(f),
      priority: f.prioridad || 'baja',
      projectKey: f.area || undefined,
    }).subscribe({
      next: (req) => this.router.navigate(['/confirmacion', req.id]),
      error: () => {
        this.error.set('Ocurrió un error al registrar la solicitud. Inténtalo nuevamente.');
        this.loading.set(false);
      },
    });
  }

  ngOnInit(): void {
    this.observer = observeSections(SECTIONS, 'apr', id => this.activeSection.set(id));
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
