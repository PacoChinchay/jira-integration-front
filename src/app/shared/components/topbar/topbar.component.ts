import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ThemeService } from '../../../core/services/theme.service';
import { IconPipe } from '../../pipes/icon.pipe';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconPipe],
  templateUrl: './topbar.component.html',
})
export class TopbarComponent {
  readonly theme = inject(ThemeService);
}
