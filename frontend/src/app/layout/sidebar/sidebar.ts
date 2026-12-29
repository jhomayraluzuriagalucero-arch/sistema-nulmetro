
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss'
})
export class Sidebar {

  menu = [
    { nombre: 'Inicio', ruta: '/inicio', icono: 'bi-house-door-fill' },
    { nombre: 'Carreras', ruta: '/careers', icono: 'bi-car-front-fill' },
    { nombre: 'Clientes', ruta: '/clients', icono: 'bi-people-fill' },
    { nombre: 'Destinos', ruta: '/destinations', icono: 'bi-geo-alt-fill' },
    { nombre: 'Reportes', ruta: '/reports', icono: 'bi-file-earmark-bar-graph-fill' },
    { nombre: 'Turnos', ruta: '/shifts', icono: 'bi-clock-fill' },
    { nombre: 'Conductores', ruta: '/drivers', icono: 'bi-person-badge-fill' },
    { nombre: 'Vehículos', ruta: '/vehicles', icono: 'bi-truck-front-fill' },
    { nombre: 'Socios', ruta: '/associates', icono: 'bi-person-fill' },
    { nombre: 'Marcas', ruta: '/brands', icono: 'bi-tags-fill' },
    { nombre: 'Tipo turno', ruta: '/shift-types', icono: 'bi-calendar-week-fill' },
    { nombre: 'Roles', ruta: '/roles', icono: 'bi-shield-lock-fill' }
  ];
}
