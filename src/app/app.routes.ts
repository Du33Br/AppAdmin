import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./routes/login/login.component').then(m => m.LoginComponent),
    title: 'Login',
  },
  {
    path: 'forbidden',
    loadComponent: () =>
      import('./routes/forbidden/forbidden.component').then(m => m.ForbiddenComponent),
    title: 'Acesso Negado',
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./routes/dashboard/dashboard.component').then(m => m.DashboardComponent),
        title: 'Dashboard',
      },
      // ── Cadastros ───────────────────────────────────────────────
      {
        path: 'cadastros/empresa',
        loadComponent: () =>
          import('./routes/cadastros/empresa/empresa.component').then(m => m.EmpresaComponent),
        title: 'Cadastro de Empresas',
      },
      {
        path: 'cadastros/area',
        loadComponent: () =>
          import('./routes/cadastros/area/area.component').then(m => m.AreaComponent),
        title: 'Cadastro de Áreas',
      },
      {
        path: 'cadastros/moderado',
        loadComponent: () =>
          import('./routes/cadastros/moderado/moderado.component').then(m => m.ModeradoComponent),
        title: 'Cadastro de Moderadores',
      },
      {
        path: 'cadastros/profissao',
        loadComponent: () =>
          import('./routes/cadastros/profissao/profissao.component').then(m => m.ProfissaoComponent),
        title: 'Cadastro de Profissões',
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
