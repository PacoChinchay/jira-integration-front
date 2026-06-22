import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RequestsService } from '../../../application/requests.service';
import { TopbarComponent } from '../../../../../shared/components/topbar/topbar.component';
import { IconPipe } from '../../../../../shared/pipes/icon.pipe';
import { TagInputComponent } from '../../../../../shared/components/tag-input/tag-input.component';
import { SegmentedComponent, SegmentedOption } from '../../../../../shared/components/segmented/segmented.component';

// ─── Catálogos ───────────────────────────────────────────────────────────────

export const PROJECTS = [
  { key: 'CORE', name: 'Delfosti Core Platform' },
  { key: 'PAY',  name: 'Pasarela de pagos' },
  { key: 'CRM',  name: 'CRM Comercial' },
  { key: 'DATA', name: 'Plataforma de Datos' },
  { key: 'WEB',  name: 'Sitio web corporativo' },
  { key: 'MOB',  name: 'App móvil clientes' },
  { key: 'INT',  name: 'Integraciones / APIs' },
  { key: 'other', name: 'Otro / no listado' },
];

export const PRIORITIES = [
  { key: 'baja',    label: 'Baja',    color: 'var(--pr-baja)' },
  { key: 'media',   label: 'Media',   color: 'var(--pr-media)' },
  { key: 'alta',    label: 'Alta',    color: 'var(--pr-alta)' },
  { key: 'critica', label: 'Crítica', color: 'var(--pr-critica)' },
];

export const CHANGE_TYPES = [
  { key: 'estandar',   label: 'Estándar (preaprobado)' },
  { key: 'normal',     label: 'Normal' },
  { key: 'emergencia', label: 'Emergencia' },
  { key: 'mayor',      label: 'Mayor' },
];

export const ENVIRONMENTS = [
  { key: 'prod', label: 'Producción (PRD)' },
  { key: 'cert', label: 'Certificación (QAS)' },
  { key: 'uat',  label: 'Aceptación (UAT)' },
];

export const VALID_STATES: SegmentedOption[] = [
  { key: 'aprobado',  label: 'Aprobado',  color: 'var(--st-done)' },
  { key: 'pendiente', label: 'Pendiente', color: 'var(--st-progress)' },
  { key: 'na',        label: 'No aplica', color: 'var(--st-discarded)' },
];

export const QA_RESULTS = [
  { key: 'pendiente',     label: 'Pendiente' },
  { key: 'aprobado',      label: 'Aprobado' },
  { key: 'observaciones', label: 'Aprobado con observaciones' },
  { key: 'rechazado',     label: 'Rechazado' },
];

export const CHECKLIST_ITEMS = [
  { key: 'codereview',   label: 'Code review aprobado',                desc: 'Revisión de código completada y aprobada' },
  { key: 'docs',         label: 'Documentación actualizada',           desc: 'Manuales técnicos y de usuario al día' },
  { key: 'rollback',     label: 'Plan de rollback definido',           desc: 'Procedimiento de reversión documentado' },
  { key: 'backup',       label: 'Respaldo previo realizado',           desc: 'Backup de base de datos y configuración' },
  { key: 'window',       label: 'Ventana de mantenimiento coordinada', desc: 'Horario acordado con operaciones' },
  { key: 'stakeholders', label: 'Stakeholders notificados',            desc: 'Comunicación enviada a los interesados' },
];

export const IMPACT_LEVELS = [
  { key: 'bajo',    label: 'Bajo' },
  { key: 'medio',   label: 'Medio' },
  { key: 'alto',    label: 'Alto' },
  { key: 'critico', label: 'Crítico' },
];

export const APPROVAL_STATES: SegmentedOption[] = [
  { key: 'pendiente', label: 'Pendiente', color: 'var(--st-progress)' },
  { key: 'aprobado',  label: 'Aprobado',  color: 'var(--st-done)' },
  { key: 'rechazado', label: 'Rechazado', color: 'var(--st-blocked)' },
];

export const APPROVALS_CONFIG = [
  { key: 'qa',           label: 'Calidad (QA)',       sub: 'Líder de QA & Testing',      icon: 'checkCircle' },
  { key: 'seguridad',    label: 'Seguridad',          sub: 'Seguridad de la información', icon: 'shield' },
  { key: 'arquitectura', label: 'Arquitectura',       sub: 'Arquitecto de software',      icon: 'sliders' },
  { key: 'negocio',      label: 'Negocio',            sub: 'Dueño del producto',          icon: 'building' },
];

export const MONITOR_STATES = [
  { key: 'pendiente',     label: 'Pendiente' },
  { key: 'sin',           label: 'Sin novedades' },
  { key: 'observaciones', label: 'Con observaciones' },
  { key: 'incidentes',    label: 'Con incidentes' },
];

export const FINAL_STATES = [
  { key: 'pendiente',     label: 'Pendiente' },
  { key: 'exitoso',       label: 'Exitoso' },
  { key: 'observaciones', label: 'Exitoso con observaciones' },
  { key: 'rollback',      label: 'Rollback ejecutado' },
  { key: 'fallido',       label: 'Fallido' },
];

export const INCIDENTES_OPTIONS: SegmentedOption[] = [
  { key: 'no', label: 'Sin incidentes', color: 'var(--st-done)' },
  { key: 'si', label: 'Con incidentes', color: 'var(--st-blocked)' },
];

export const SECTIONS = [
  { id: 'general',           num: '01', label: 'Información general',    sub: 'Identificación del pase',        icon: 'info' },
  { id: 'detalle',           num: '02', label: 'Detalle del pase',        sub: 'Qué y cuándo se despliega',      icon: 'zap' },
  { id: 'validaciones',      num: '03', label: 'Validaciones previas',    sub: 'Pruebas y checklist',             icon: 'checkCircle' },
  { id: 'responsabilidades', num: '04', label: 'Responsabilidades',       sub: 'Matriz RACI',                    icon: 'users' },
  { id: 'riesgos',           num: '05', label: 'Riesgos y contingencia',  sub: 'Impacto y mitigación',            icon: 'shield' },
  { id: 'autorizaciones',    num: '06', label: 'Autorizaciones',          sub: 'Aprobaciones requeridas',         icon: 'key' },
  { id: 'seguimiento',       num: '07', label: 'Seguimiento post-pase',   sub: 'Resultados del despliegue',       icon: 'flag' },
];

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface Aprobacion { estado: string; quien: string; }

export interface FileItem { name: string; size: number; }

export interface PaseFormModel {
  proyecto: string;
  solicitante: string;
  correoSolicitante: string;
  fechaSolicitud: string;
  estadoActual: string;
  prioridad: string;
  tipoCambio: string;
  ambienteDestino: string;
  fechaProgramada: string;
  horaEstimada: string;
  duracionPrevista: string;
  descripcionCambio: string;
  componentesAfectados: string[];
  artefactosEntregados: string[];
  pruebasDev: string;
  pruebasQas: string;
  resultadoQa: string;
  checklist: Record<string, boolean>;
  responsable: string;
  accountable: string;
  consulted: string[];
  informed: string[];
  riesgosIdentificados: string;
  impactoEsperado: string;
  rto: string;
  planContingencia: string;
  aprobaciones: Record<string, Aprobacion>;
  evidencia: FileItem[];
  monitoreoInicial: string;
  estadoFinalPase: string;
  incidentesDetectados: string;
  incidentesDetalle: string;
}

const REQUIRED: (keyof PaseFormModel)[] = [
  'proyecto', 'solicitante', 'correoSolicitante',
  'prioridad', 'tipoCambio', 'ambienteDestino',
  'fechaProgramada', 'descripcionCambio',
];

const FIELD_SECTION: Partial<Record<keyof PaseFormModel, string>> = {
  proyecto: 'general', solicitante: 'general', correoSolicitante: 'general',
  prioridad: 'general', tipoCambio: 'general', ambienteDestino: 'general',
  fechaProgramada: 'detalle', descripcionCambio: 'detalle',
};

function initialForm(): PaseFormModel {
  return {
    proyecto: '', solicitante: '', correoSolicitante: '',
    fechaSolicitud: new Date().toISOString().slice(0, 10),
    estadoActual: 'Borrador', prioridad: '', tipoCambio: '', ambienteDestino: 'prod',
    fechaProgramada: '', horaEstimada: '', duracionPrevista: '', descripcionCambio: '',
    componentesAfectados: [], artefactosEntregados: [],
    pruebasDev: 'pendiente', pruebasQas: 'pendiente', resultadoQa: 'pendiente',
    checklist: {},
    responsable: '', accountable: '', consulted: [], informed: [],
    riesgosIdentificados: '', impactoEsperado: '', rto: '', planContingencia: '',
    aprobaciones: {
      qa: { estado: 'pendiente', quien: '' },
      seguridad: { estado: 'pendiente', quien: '' },
      arquitectura: { estado: 'pendiente', quien: '' },
      negocio: { estado: 'pendiente', quien: '' },
    },
    evidencia: [], monitoreoInicial: 'pendiente',
    estadoFinalPase: 'pendiente', incidentesDetectados: 'no', incidentesDetalle: '',
  };
}

// ─── Composition de descripción para Jira ────────────────────────────────────

function buildDescription(f: PaseFormModel): string {
  const sep = '\n\n';
  const proyectoLabel = PROJECTS.find(p => p.key === f.proyecto)?.name ?? f.proyecto;
  const tipoLabel = CHANGE_TYPES.find(t => t.key === f.tipoCambio)?.label ?? f.tipoCambio;
  const envLabel = ENVIRONMENTS.find(e => e.key === f.ambienteDestino)?.label ?? f.ambienteDestino;
  const priorLabel = PRIORITIES.find(p => p.key === f.prioridad)?.label ?? f.prioridad;
  const qaLabel = QA_RESULTS.find(q => q.key === f.resultadoQa)?.label ?? f.resultadoQa;
  const impactoLabel = IMPACT_LEVELS.find(i => i.key === f.impactoEsperado)?.label ?? f.impactoEsperado;

  const checklist = CHECKLIST_ITEMS
    .map(item => `${f.checklist[item.key] ? '✅' : '⬜'} ${item.label}`)
    .join('\n');

  const aprobaciones = APPROVALS_CONFIG.map(a => {
    const apb = f.aprobaciones[a.key];
    const emoji = apb.estado === 'aprobado' ? '✅' : apb.estado === 'rechazado' ? '❌' : '⏳';
    return `${emoji} ${a.label}: ${apb.estado.toUpperCase()}${apb.quien ? ' – ' + apb.quien : ''}`;
  }).join('\n');

  const lines: string[] = [];

  lines.push('*INFORMACIÓN GENERAL*');
  lines.push(`• Proyecto: ${proyectoLabel}`);
  lines.push(`• Tipo de cambio: ${tipoLabel}`);
  lines.push(`• Ambiente: ${envLabel}`);
  lines.push(`• Prioridad: ${priorLabel}`);
  lines.push(`• Estado: ${f.estadoActual}`);
  lines.push(`• Fecha de solicitud: ${f.fechaSolicitud}`);

  lines.push(sep + '*DETALLE DEL PASE*');
  const horario = [f.fechaProgramada, f.horaEstimada].filter(Boolean).join(' ');
  lines.push(`• Fecha programada: ${horario || '—'}`);
  if (f.duracionPrevista) lines.push(`• Duración prevista: ${f.duracionPrevista}`);
  if (f.componentesAfectados.length) lines.push(`• Componentes afectados: ${f.componentesAfectados.join(', ')}`);
  if (f.artefactosEntregados.length) lines.push(`• Artefactos entregados: ${f.artefactosEntregados.join(', ')}`);
  lines.push('');
  lines.push(f.descripcionCambio);

  lines.push(sep + '*VALIDACIONES PREVIAS*');
  lines.push(`• Pruebas en DEV: ${f.pruebasDev}`);
  lines.push(`• Pruebas en QAS: ${f.pruebasQas}`);
  lines.push(`• Resultado de QA: ${qaLabel}`);
  lines.push('');
  lines.push(checklist);

  lines.push(sep + '*RESPONSABILIDADES (RACI)*');
  lines.push(`• Responsable (R): ${f.responsable || '—'}`);
  lines.push(`• Accountable (A): ${f.accountable || '—'}`);
  if (f.consulted.length) lines.push(`• Consultados (C): ${f.consulted.join(', ')}`);
  if (f.informed.length) lines.push(`• Informados (I): ${f.informed.join(', ')}`);

  lines.push(sep + '*RIESGOS Y CONTINGENCIA*');
  if (f.impactoEsperado) lines.push(`• Impacto esperado: ${impactoLabel}`);
  if (f.rto) lines.push(`• Tiempo de recuperación (RTO): ${f.rto}`);
  if (f.riesgosIdentificados) { lines.push('\nRiesgos identificados:'); lines.push(f.riesgosIdentificados); }
  if (f.planContingencia) { lines.push('\nPlan de contingencia:'); lines.push(f.planContingencia); }

  lines.push(sep + '*AUTORIZACIONES*');
  lines.push(aprobaciones);

  lines.push(sep + '*SEGUIMIENTO POST-PASE*');
  const monitorLabel = MONITOR_STATES.find(m => m.key === f.monitoreoInicial)?.label ?? f.monitoreoInicial;
  const finalLabel = FINAL_STATES.find(s => s.key === f.estadoFinalPase)?.label ?? f.estadoFinalPase;
  lines.push(`• Monitoreo inicial: ${monitorLabel}`);
  lines.push(`• Estado final del pase: ${finalLabel}`);
  lines.push(`• Incidentes detectados: ${f.incidentesDetectados === 'si' ? 'Sí' : 'No'}`);
  if (f.incidentesDetectados === 'si' && f.incidentesDetalle) {
    lines.push('\nDetalle de incidentes:');
    lines.push(f.incidentesDetalle);
  }
  if (f.evidencia.length) {
    lines.push(`\nEvidencia adjunta: ${f.evidencia.map(e => e.name).join(', ')}`);
  }

  return lines.join('\n');
}

// ─── Componente ───────────────────────────────────────────────────────────────

@Component({
  selector: 'app-request-form',
  standalone: true,
  imports: [TopbarComponent, IconPipe, TagInputComponent, SegmentedComponent, FormsModule],
  templateUrl: './request-form.component.html',
  styleUrl: './request-form.component.scss',
})
export class RequestFormComponent implements OnInit, OnDestroy {
  private readonly requestsService = inject(RequestsService);
  private readonly router = inject(Router);
  private observer: IntersectionObserver | null = null;

  readonly SECTIONS = SECTIONS;
  readonly PROJECTS = PROJECTS;
  readonly PRIORITIES = PRIORITIES;
  readonly CHANGE_TYPES = CHANGE_TYPES;
  readonly ENVIRONMENTS = ENVIRONMENTS;
  readonly VALID_STATES = VALID_STATES;
  readonly QA_RESULTS = QA_RESULTS;
  readonly CHECKLIST_ITEMS = CHECKLIST_ITEMS;
  readonly IMPACT_LEVELS = IMPACT_LEVELS;
  readonly APPROVAL_STATES = APPROVAL_STATES;
  readonly APPROVALS_CONFIG = APPROVALS_CONFIG;
  readonly MONITOR_STATES = MONITOR_STATES;
  readonly FINAL_STATES = FINAL_STATES;
  readonly INCIDENTES_OPTIONS = INCIDENTES_OPTIONS;

  readonly form = signal<PaseFormModel>(initialForm());
  readonly submitted = signal(false);
  readonly activeSection = signal('general');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly sectionDone = computed(() => {
    const f = this.form();
    const checklistDone = Object.values(f.checklist).filter(Boolean).length === CHECKLIST_ITEMS.length;
    return {
      general:           !!(f.proyecto && f.solicitante && f.correoSolicitante && f.prioridad && f.tipoCambio && f.ambienteDestino),
      detalle:           !!(f.fechaProgramada && f.descripcionCambio.trim()),
      validaciones:      f.resultadoQa !== 'pendiente' && checklistDone,
      responsabilidades: !!(f.responsable && f.accountable),
      riesgos:           !!(f.riesgosIdentificados.trim() && f.impactoEsperado && f.planContingencia.trim()),
      autorizaciones:    APPROVALS_CONFIG.every(a => f.aprobaciones[a.key].estado !== 'pendiente'),
      seguimiento:       f.estadoFinalPase !== 'pendiente',
    } as Record<string, boolean>;
  });

  readonly doneCount = computed(() => Object.values(this.sectionDone()).filter(Boolean).length);

  readonly checkedCount = computed(() => Object.values(this.form().checklist).filter(Boolean).length);

  set<K extends keyof PaseFormModel>(key: K, value: PaseFormModel[K]): void {
    this.form.update(f => ({ ...f, [key]: value }));
  }

  setAprobacion(role: string, patch: Partial<Aprobacion>): void {
    this.form.update(f => ({
      ...f,
      aprobaciones: { ...f.aprobaciones, [role]: { ...f.aprobaciones[role], ...patch } },
    }));
  }

  toggleChecklist(key: string): void {
    this.form.update(f => ({
      ...f,
      checklist: { ...f.checklist, [key]: !f.checklist[key] },
    }));
  }

  hasError(key: keyof PaseFormModel): boolean {
    if (!this.submitted()) return false;
    const val = this.form()[key];
    if (Array.isArray(val)) return val.length === 0 && REQUIRED.includes(key);
    return REQUIRED.includes(key) && !String(val ?? '').trim();
  }

  jump(id: string): void {
    const el = document.getElementById('sec-' + id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top, behavior: 'smooth' });
    }
    this.activeSection.set(id);
  }

  addFiles(list: FileList | null): void {
    if (!list) return;
    const curr = [...this.form().evidencia];
    for (const f of Array.from(list)) {
      if (curr.length >= 4) break;
      if (f.size > 5 * 1024 * 1024) continue;
      curr.push({ name: f.name, size: f.size });
    }
    this.form.update(f => ({ ...f, evidencia: curr }));
  }

  removeFile(index: number): void {
    this.form.update(f => ({ ...f, evidencia: f.evidencia.filter((_, i) => i !== index) }));
  }

  onDrop(e: DragEvent): void {
    e.preventDefault();
    this.addFiles(e.dataTransfer?.files ?? null);
  }

  fmtSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  submit(): void {
    this.submitted.set(true);
    const f = this.form();
    const missing = REQUIRED.filter(k => {
      const v = f[k];
      return Array.isArray(v) ? v.length === 0 : !String(v ?? '').trim();
    });

    if (missing.length) {
      const firstSection = FIELD_SECTION[missing[0]] ?? 'general';
      this.jump(firstSection);
      this.error.set(`Faltan ${missing.length} campo(s) obligatorio(s). Por favor revisa los campos marcados.`);
      return;
    }

    this.error.set(null);
    this.loading.set(true);

    const proyectoLabel = PROJECTS.find(p => p.key === f.proyecto)?.name ?? f.proyecto;
    const tipoLabel = CHANGE_TYPES.find(t => t.key === f.tipoCambio)?.label ?? f.tipoCambio;
    const envLabel = ENVIRONMENTS.find(e => e.key === f.ambienteDestino)?.label ?? f.ambienteDestino;
    const subject = `[${proyectoLabel}] ${tipoLabel} – ${envLabel}`;

    this.requestsService.submitRequest({
      requesterName: f.solicitante,
      requesterEmail: f.correoSolicitante,
      subject,
      description: buildDescription(f),
      priority:    f.prioridad,
      environment: f.ambienteDestino,
      changeType:  f.tipoCambio,
      projectKey:  f.proyecto,
    }).subscribe({
      next: (req) => this.router.navigate(['/confirmacion', req.id]),
      error: () => {
        this.error.set('Ocurrió un error al enviar la solicitud. Inténtalo nuevamente.');
        this.loading.set(false);
      },
    });
  }

  ngOnInit(): void {
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            this.activeSection.set(entry.target.id.replace('sec-', ''));
            break;
          }
        }
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0 },
    );
    SECTIONS.forEach(s => {
      const el = document.getElementById('sec-' + s.id);
      if (el) this.observer!.observe(el);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
