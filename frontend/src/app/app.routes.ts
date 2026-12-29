
import { Routes } from '@angular/router';
import { Shell } from './layout/shell/shell';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login').then(m => m.Login)
  },

  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [

      {
        path: 'inicio',
        loadComponent: () =>
          import('./pages/dashboard/dashboard')
            .then(m => m.Dashboard)
      },
      {
        path: 'clients',
        loadComponent: () =>
          import('./pages/clients/clients')
            .then(m => m.Clients)
      },
      {
        path: 'careers',
        loadComponent: () =>
          import('./pages/careers/careers')
            .then(m => m.Careers)
      },
      {
        path: 'destinations',
        loadComponent: () =>
          import('./pages/destinations/destinations')
            .then(m => m.Destinations)
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./pages/reports/reports')
            .then(m => m.Reports)
      },
      {
        path: 'shifts',
        loadComponent: () =>
          import('./pages/shifts/shifts')
            .then(m => m.Shifts)
      },
      {
        path: 'drivers',
        loadComponent: () =>
          import('./pages/drivers/drivers')
            .then(m => m.Drivers)
      },
      {
        path: 'vehicles',
        loadComponent: () =>
          import('./pages/vehicles/vehicles')
            .then(m => m.Vehicles)
      },
      {
        path: 'associates',
        loadComponent: () =>
          import('./pages/associates/associates')
            .then(m => m.Associates)
      },
      {
        path: 'brands',
        loadComponent: () =>
          import('./pages/brands/brands')
            .then(m => m.Brands)
      },
      {
        path: 'shift-types',
        loadComponent: () =>
          import('./pages/shift-types/shift-types')
            .then(m => m.ShiftTypes)
      },
      {
        path: 'roles',
        loadComponent: () =>
          import('./pages/roles/roles')
            .then(m => m.Roles)
      }

    ]
  },

  {
    path: '**',
    redirectTo: 'login'
  }

];
