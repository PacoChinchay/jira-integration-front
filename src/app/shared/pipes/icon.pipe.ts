import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

const PATHS: Record<string, string> = {
  send:        'M22 2 11 13M22 2l-7 20-4-9-9-4z',
  moon:        'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  sun:         'M12 3v2M12 19v2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M3 12h2M19 12h2M5.6 18.4l1.4-1.4M17 7l1.4-1.4|circle:12,12,4',
  check:       'M20 6L9 17l-5-5',
  checkCircle: 'M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4L12 14.01l-3-3',
  alert:       'M12 8v4M12 16h.01|circle:12,12,10',
  alertTri:    'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
  info:        'M12 16v-5M12 8h.01|circle:12,12,10',
  search:      'M21 21l-4.3-4.3|circle:11,11,7',
  copy:        'M9 9h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V11a2 2 0 0 1 2-2z|path:M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1',
  external:    'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3',
  ticket:      'M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2 2 2 0 0 0 0 6 2 2 0 0 1-2 2H5a2 2 0 0 1-2-2 2 2 0 0 0 0-6z|path:M13 7v10',
  arrowLeft:   'M19 12H5M12 19l-7-7 7-7',
  arrowRight:  'M5 12h14M12 5l7 7-7 7',
  chevDown:    'M6 9l6 6 6-6',
  chevRight:   'M9 6l6 6-6 6',
  mail:        'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z|path:M22 7l-10 6L2 7',
  calendar:    'M8 2v4M16 2v4M3 10h18|path:M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  user:        'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2|circle:12,7,4',
  users:       'M17 21v-2a4 4 0 0 0-3-3.87M9 21v-2a4 4 0 0 1 3-3.87|circle:9,7,4|path:M16 3.13a4 4 0 0 1 0 7.75',
  dashboard:   'M3 3h8v8H3zM13 3h8v5h-8zM13 12h8v9h-8zM3 15h8v6H3z',
  list:        'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  inbox:       'M22 12h-6l-2 3h-4l-2-3H2|path:M5.5 5.5 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.5A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.5z',
  settings:    'M12.2 2h-.4a2 2 0 0 0-2 2 1.7 1.7 0 0 1-.85 1.48 1.7 1.7 0 0 1-1.7 0 2 2 0 0 0-2.74.73l-.2.35a2 2 0 0 0 .73 2.73 1.7 1.7 0 0 1 0 2.94 2 2 0 0 0-.73 2.73l.2.35a2 2 0 0 0 2.73.73 1.7 1.7 0 0 1 2.55 1.47 2 2 0 0 0 2 2h.4a2 2 0 0 0 2-2 1.7 1.7 0 0 1 2.55-1.47 2 2 0 0 0 2.73-.73l.2-.35a2 2 0 0 0-.73-2.73 1.7 1.7 0 0 1 0-2.94 2 2 0 0 0 .73-2.73l-.2-.35a2 2 0 0 0-2.73-.73 1.7 1.7 0 0 1-2.55-1.47 2 2 0 0 0-2-2z|circle:12,12,3',
  logout:      'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  plus:        'M12 5v14M5 12h14',
  file:        'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6',
  zap:         'M13 2L3 14h9l-1 8 10-12h-9z',
  sparkles:    'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 3v4M21 5h-4M5 17v4M7 19H3',
  building:    'M3 21h18M5 21V7l8-4v18M19 21V11l-6-3M9 9v.01M9 12v.01M9 15v.01M9 18v.01',
  refresh:     'M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5',
  bell:        'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
  link:        'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7|path:M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
  edit:        'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7|path:M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z',
  sliders:     'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  lock:        'M5 11h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2z|path:M7 11V7a5 5 0 0 1 10 0v4',
  x:           'M18 6L6 18M6 6l12 12',
  shield:      'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  key:         'M21 2l-2 2M15.5 7.5 19 4M9.6 11.4a5 5 0 1 0 3 3l5.9-5.9|circle:7,16,2',
  flag:        'M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7',
  upload:      'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
  clock:       'M12 7v5l3 2|circle:12,12,9',
  check2:      'M20 6L9 17l-5-5',
  bug:         'M8 2l1.5 1.5M16 2l-1.5 1.5M9 7h6a3 3 0 0 1 3 3v3a6 6 0 0 1-12 0v-3a3 3 0 0 1 3-3zM3 13h3M18 13h3M4 6l2.5 2M20 6l-2.5 2M3 19l3-1.5M21 19l-3-1.5M12 7v13',
  more:        'M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  chevLeft:    'M15 6l-6 6 6 6',
  arrowUp:     'M12 19V5M5 12l7-7 7 7',
};

function buildSvg(name: string, size: number): string {
  const raw = PATHS[name];
  if (!raw) return '';
  const parts = raw.split('|');
  const inner = parts.map(p => {
    if (p.startsWith('circle:')) {
      const [cx, cy, r] = p.slice(7).split(',');
      return `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
    }
    if (p.startsWith('path:')) return `<path d="${p.slice(5)}"/>`;
    return `<path d="${p}"/>`;
  }).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

@Pipe({ name: 'icon', standalone: true, pure: true })
export class IconPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}
  transform(name: string, size = 24): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(buildSvg(name, size));
  }
}
