
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {

  private api = 'http://localhost:3001/api';

  totalClientes = 0;
  totalVehiculos = 0;
  totalCarreras = 0;
  vehiculosDisponibles = 0;
  vehiculosEnCarrera = 0;

  cargando = true;
  error = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarDashboard();
  }

  cargarDashboard(): void {
    this.cargando = true;
    this.error = '';

    let respuestas = 0;
    let huboError = false;

    const finalizar = () => {
      respuestas++;

      if (respuestas === 3) {
        this.cargando = false;

        if (huboError) {
          this.error = 'No se pudieron cargar todos los datos del inicio.';
        }
      }
    };

    this.http.get<any[]>(`${this.api}/clients`).subscribe({
      next: (data) => {
        this.totalClientes = data.length;
        finalizar();
      },
      error: () => {
        huboError = true;
        finalizar();
      }
    });

    this.http.get<any[]>(`${this.api}/vehicles`).subscribe({
      next: (data) => {
        this.totalVehiculos = data.length;

        this.vehiculosDisponibles = data.filter(
          v => v.estado === 'DISPONIBLE'
        ).length;

        this.vehiculosEnCarrera = data.filter(
          v => v.estado === 'EN_CARRERA'
        ).length;

        finalizar();
      },
      error: () => {
        huboError = true;
        finalizar();
      }
    });

    this.http.get<any[]>(`${this.api}/careers`).subscribe({
      next: (data) => {
        this.totalCarreras = data.length;
        finalizar();
      },
      error: () => {
        huboError = true;
        finalizar();
      }
    });
  }
}
