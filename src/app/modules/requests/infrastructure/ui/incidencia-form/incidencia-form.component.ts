import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RequestsService } from '../../../application/requests.service';
import { TopbarComponent } from '../../../../../shared/components/topbar/topbar.component';
import { IconPipe } from '../../../../../shared/pipes/icon.pipe';
import { SegmentedComponent, SegmentedOption } from '../../../../../shared/components/segmented/segmented.component';
import { PROJECTS } from '../../../domain/catalogs';
import { observeSections } from '../../../../../shared/utils/section-observer.util';

// ─── Catálogos ───────────────────────────────────────────────────────────────

const SECTIONS = [
  { id: 'clasificacion', num: '01', label: 'Clasificación',  sub: 'Tipo y severidad',      icon: 'alertTri' },
  { id: 'descripcion',   num: '02', label: 'Descripción',    sub: 'Detalle del problema',   icon: 'file' },
  { id: 'atencion',      num: '03', label: 'Atención',       sub: 'Responsables y estado',  icon: 'users' },
  { id: 'cierre',        num: '04', label: 'Cierre',         sub: 'Resolución y evidencia', icon: 'checkCircle' },
];

const SEVERIDADES: SegmentedOption[] = [
  { key: 'p1', label: 'P1 — Crítica', color: 'var(--st-blocked)' },
  { key: 'p2', label: 'P2 — Alta',    color: 'var(--pr-alta)' },
  { key: 'p3', label: 'P3 — Media',   color: 'var(--pr-media)' },
  { key: 'p4', label: 'P4 — Baja',    color: 'var(--pr-baja)' },
];

const CATEGORIAS = [
  { value: 'infra',       label: 'Infraestructura' },
  { value: 'aplicacion',  label: 'Aplicación' },
  { value: 'red',         label: 'Red / Conectividad' },
  { value: 'seguridad',   label: 'Seguridad' },
  { value: 'bd',          label: 'Base de datos' },
  { value: 'integracion', label: 'Integración / API' },
  { value: 'otro',        label: 'Otro' },
];

const ESTADOS = [
  { value: 'nuevo',       label: 'Nuevo' },
  { value: 'diagnostico', label: 'En diagnóstico' },
  { value: 'resolucion',  label: 'En resolución' },
  { value: 'resuelto',    label: 'Resuelto' },
  { value: 'cerrado',     label: 'Cerrado' },
];

const CAUSAS_RAIZ = [
  { value: 'config',      label: 'Error de configuración' },
  { value: 'codigo',      label: 'Defecto de código' },
  { value: 'infra',       label: 'Falla de infraestructura' },
  { value: 'tercero',     label: 'Servicio externo / tercero' },
  { value: 'humano',      label: 'Error humano / operacional' },
  { value: 'desconocida', label: 'Causa aún desconocida' },
  { value: 'otro',        label: 'Otra' },
];

const ESTADOS_FINAL = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'resuelto',  label: 'Resuelto' },
  { value: 'cerrado',   label: 'Cerrado' },
  { value: 'derivado',  label: 'Derivado a cambio' },
];

// ─── Modelo ──────────────────────────────────────────────────────────────────

interface FileItem { name: string; size: number; }

interface IncidenciaFormModel {
  solicitante: string;
  correoSolicitante: string;
  titulo: string;
  categoria: string;
  severidad: string;
  proyecto: string;
  fechaDeteccion: string;
  horaDeteccion: string;
  descripcion: string;
  impacto: string;
  pasos: string;
  estado: string;
  responsable: string;
  equipo: string;
  workaround: string;
  causeRaiz: string;
  solucion: string;
  estadoFinal: string;
  evidencia: FileItem[];
}

const REQUIRED: (keyof IncidenciaFormModel)[] = [
  'solicitante', 'correoSolicitante', 'titulo', 'categoria', 'severidad', 'proyecto', 'descripcion',
];

function initialForm(): IncidenciaFormModel {
  const now = new Date();
  return {
    solicitante: '', correoSolicitante: '',
    titulo: '', categoria: '', severidad: '', proyecto: '',
    fechaDeteccion: now.toISOString().slice(0, 10),
    horaDeteccion: now.toTimeString().slice(0, 5),
    descripcion: '', impacto: '', pasos: '',
    estado: 'nuevo', responsable: '', equipo: '', workaround: '',
    causeRaiz: '', solucion: '', estadoFinal: 'pendiente', evidencia: [],
  };
}

function buildDescription(f: IncidenciaFormModel): string {
  const proyectoLabel = PROJECTS.find(p => p.key === f.proyecto)?.name ?? f.proyecto;
  const lines: string[] = [];

  lines.push('*CLASIFICACIÓN*');
  lines.push(`• Título: ${f.titulo}`);
  lines.push(`• Categoría: ${f.categoria}`);
  lines.push(`• Severidad: ${f.severidad.toUpperCase()}`);
  lines.push(`• Proyecto: ${proyectoLabel}`);
  lines.push(`• Fecha detección: ${f.fechaDeteccion} ${f.horaDeteccion}`);

  lines.push('\n*DESCRIPCIÓN DEL INCIDENTE*');
  lines.push(f.descripcion);
  if (f.impacto) { lines.push('\nImpacto:'); lines.push(f.impacto); }
  if (f.pasos) { lines.push('\nPasos para reproducir:'); lines.push(f.pasos); }

  lines.push('\n*ATENCIÓN*');
  lines.push(`• Estado: ${f.estado}`);
  if (f.responsable) lines.push(`• Responsable: ${f.responsable}`);
  if (f.equipo) lines.push(`• Equipo: ${f.equipo}`);
  if (f.workaround) { lines.push('\nWorkaround:'); lines.push(f.workaround); }

  lines.push('\n*CIERRE*');
  if (f.causeRaiz) lines.push(`• Causa raíz: ${f.causeRaiz}`);
  lines.push(`• Estado final: ${f.estadoFinal}`);
  if (f.solucion) { lines.push('\nSolución:'); lines.push(f.solucion); }

  return lines.join('\n');
}

// ─── Componente ──────────────────────────────────────────────────────────────

@Component({
  selector: 'app-incidencia-form',
  standalone: true,
  imports: [TopbarComponent, IconPipe, SegmentedComponent, FormsModule],
  templateUrl: './incidencia-form.component.html',
})
export class IncidenciaFormComponent implements OnInit, OnDestroy {
  private readonly requestsService = inject(RequestsService);
  private readonly router = inject(Router);
  private observer: IntersectionObserver | null = null;

  readonly SECTIONS = SECTIONS;
  readonly PROJECTS = PROJECTS;
  readonly SEVERIDADES = SEVERIDADES;
  readonly CATEGORIAS = CATEGORIAS;
  readonly ESTADOS = ESTADOS;
  readonly CAUSAS_RAIZ = CAUSAS_RAIZ;
  readonly ESTADOS_FINAL = ESTADOS_FINAL;

  readonly form = signal<IncidenciaFormModel>(initialForm());
  readonly submitted = signal(false);
  readonly activeSection = signal('clasificacion');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly sectionDone = computed(() => {
    const f = this.form();
    return {
      clasificacion: !!(f.titulo && f.categoria && f.severidad && f.proyecto && f.solicitante && f.correoSolicitante),
      descripcion:   !!(f.descripcion.trim()),
      atencion:      !!(f.responsable),
      cierre:        f.estadoFinal !== 'pendiente',
    } as Record<string, boolean>;
  });

  readonly doneCount = computed(() => Object.values(this.sectionDone()).filter(Boolean).length);

  set<K extends keyof IncidenciaFormModel>(key: K, value: IncidenciaFormModel[K]): void {
    this.form.update(f => ({ ...f, [key]: value }));
  }

  hasError(key: keyof IncidenciaFormModel): boolean {
    if (!this.submitted()) return false;
    const val = this.form()[key];
    if (Array.isArray(val)) return val.length === 0 && (REQUIRED as string[]).includes(key);
    return (REQUIRED as string[]).includes(key) && !String(val ?? '').trim();
  }

  jump(id: string): void {
    const el = document.getElementById('inc-' + id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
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
    const missing = REQUIRED.filter(k => !String(f[k] ?? '').trim());
    if (missing.length) {
      this.jump('clasificacion');
      this.error.set(`Faltan ${missing.length} campo(s) obligatorio(s).`);
      return;
    }

    this.error.set(null);
    this.loading.set(true);

    const proyectoLabel = PROJECTS.find(p => p.key === f.proyecto)?.name ?? f.proyecto;
    const subject = `[${f.severidad.toUpperCase()}] ${f.titulo} — ${proyectoLabel}`;

    this.requestsService.submitRequest({
      requesterName:  f.solicitante,
      requesterEmail: f.correoSolicitante,
      subject,
      description: buildDescription(f),
      priority: f.severidad,
      projectKey: f.proyecto,
    }).subscribe({
      next: (req) => this.router.navigate(['/confirmacion', req.id]),
      error: () => {
        this.error.set('Ocurrió un error al registrar la incidencia. Inténtalo nuevamente.');
        this.loading.set(false);
      },
    });
  }

  ngOnInit(): void {
    this.observer = observeSections(SECTIONS, 'inc', id => this.activeSection.set(id));
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
