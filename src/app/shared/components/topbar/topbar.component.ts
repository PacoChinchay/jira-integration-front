import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ThemeService } from '../../../core/services/theme.service';
import { AuthService } from '../../../modules/auth/auth.service';
import { IconPipe } from '../../pipes/icon.pipe';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, IconPipe],
  templateUrl: './topbar.component.html',
})
export class TopbarComponent {
  readonly theme = inject(ThemeService);
  readonly auth = inject(AuthService);

  logout() {
    this.auth.logout();
  }
}
