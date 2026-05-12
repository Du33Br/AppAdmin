import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { SidebarService } from '../../core/services/sidebar.service';
import { AuthService } from '../../core/services/auth.service';

interface NavGroup { type: 'group'; label: string; }
interface NavLink  { type?: 'link'; label: string; icon: string; route: string; }
type NavItem = NavGroup | NavLink;

@Component({
  selector: 'app-sidebar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    MatIconModule,
    MatDividerModule,
    MatTooltipModule,
    MatButtonModule,
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  readonly sidebarService = inject(SidebarService);
  readonly authService = inject(AuthService);

  readonly navItems = signal<NavItem[]>([
    // Principal
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },

    // Cadastros
    { type: 'group', label: 'Cadastros' },
    { label: 'Empresa',   icon: 'business',        route: '/cadastros/empresa' },
    { label: 'Área',      icon: 'category',        route: '/cadastros/area' },
    { label: 'Moderado',  icon: 'manage_accounts', route: '/cadastros/moderado' },
    { label: 'Profissão', icon: 'work_outline',    route: '/cadastros/profissao' },

    // Sistema
    { type: 'group', label: 'Sistema' },
    { label: 'Configurações', icon: 'settings', route: '/settings' },
  ]);

  logout() {
    this.authService.logout();
  }
}
