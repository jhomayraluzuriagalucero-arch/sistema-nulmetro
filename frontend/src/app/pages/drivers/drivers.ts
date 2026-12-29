
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Vehicle {
  id: number;
  unidad: number;
  placa: string;
}

interface Driver {
  id: number;
  nombres: string;
  apellidos?: string;
  cedula: string;
  telefono?: string;
  direccion?: string;
  licencia?: string;
  estado: boolean;
  vehiculo?: Vehicle | null;
}

@Component({
  selector: 'app-drivers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './drivers.html',
  styleUrl: './drivers.scss',
})
export class Drivers implements OnInit {
  private api = 'http://localhost:3001/api';

  conductores: Driver[] = [];
  vehiculos: Vehicle[] = [];

  buscar = '';
  mostrarFormulario = false;
  editando = false;
  guardando = false;

  mensaje = '';
  error = '';

  paginaActual = 1;
  registrosPorPagina = 10;

  conductor: any = this.formularioVacio();

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarConductores();
    this.cargarVehiculos();
  }

  formularioVacio() {
    return {
      nombres: '',
      apellidos: '',
      cedula: '',
      telefono: '',
      direccion: '',
      licencia: '',
      vehiculoId: '',
      estado: true,
    };
  }

  cargarConductores(): void {
    this.http.get<Driver[]>(`${this.api}/drivers`).subscribe({
      next: (data) => {
        this.conductores = data || [];
        if (this.paginaActual > this.totalPaginas) {
          this.paginaActual = this.totalPaginas;
        }
      },
      error: () => {
        this.error = 'No se pudieron cargar los conductores.';
      },
    });
  }

  cargarVehiculos(): void {
    this.http.get<Vehicle[]>(`${this.api}/vehicles`).subscribe({
      next: (data) => {
        this.vehiculos = data || [];
      },
      error: () => {
        this.error = 'No se pudieron cargar los vehículos.';
      },
    });
  }

  get conductoresFiltrados(): Driver[] {
    const texto = this.buscar.toLowerCase().trim();

    if (!texto) return this.conductores;

    return this.conductores.filter((item) => {
      const nombre = `${item.nombres} ${item.apellidos || ''}`.toLowerCase();
      const cedula = (item.cedula || '').toLowerCase();
      const telefono = (item.telefono || '').toLowerCase();
      const direccion = (item.direccion || '').toLowerCase();
      const carro = item.vehiculo?.placa?.toLowerCase() || '';

      return (
        nombre.includes(texto) ||
        cedula.includes(texto) ||
        telefono.includes(texto) ||
        direccion.includes(texto) ||
        carro.includes(texto)
      );
    });
  }

  get totalPaginas(): number {
    return Math.max(
      1,
      Math.ceil(this.conductoresFiltrados.length / this.registrosPorPagina),
    );
  }

  get conductoresPaginados(): Driver[] {
    const inicio = (this.paginaActual - 1) * this.registrosPorPagina;

    return this.conductoresFiltrados.slice(
      inicio,
      inicio + this.registrosPorPagina,
    );
  }

  get paginas(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
  }

  get desde(): number {
    return this.conductoresFiltrados.length === 0
      ? 0
      : (this.paginaActual - 1) * this.registrosPorPagina + 1;
  }

  get hasta(): number {
    return Math.min(
      this.paginaActual * this.registrosPorPagina,
      this.conductoresFiltrados.length,
    );
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

  buscarConductor(): void {
    this.paginaActual = 1;
  }

  abrirFormulario(): void {
    this.conductor = this.formularioVacio();
    this.editando = false;
    this.mostrarFormulario = true;
    this.mensaje = '';
    this.error = '';
  }

  editarConductor(item: Driver): void {
    this.conductor = {
      nombres: item.nombres || '',
      apellidos: item.apellidos || '',
      cedula: item.cedula || '',
      telefono: item.telefono || '',
      direccion: item.direccion || '',
      licencia: item.licencia || '',
      vehiculoId: item.vehiculo?.id?.toString() || '',
      estado: item.estado,
    };

    this.idEditando = item.id;
    this.editando = true;
    this.mostrarFormulario = true;
    this.mensaje = '';
    this.error = '';
  }

  idEditando: number | null = null;

  guardarConductor(): void {
    this.error = '';
    this.mensaje = '';

    if (
      !this.conductor.nombres.trim() ||
      !/^\d{10}$/.test(this.conductor.cedula.trim())
    ) {
      this.error = 'Ingresa el nombre y una cédula válida de 10 dígitos.';
      return;
    }

    const datos = {
      ...this.conductor,
      nombres: this.conductor.nombres.trim(),
      apellidos: this.conductor.apellidos.trim(),
      cedula: this.conductor.cedula.trim(),
      vehiculoId: this.conductor.vehiculoId
        ? Number(this.conductor.vehiculoId)
        : null,
    };

    this.guardando = true;

    const peticion = this.editando && this.idEditando
      ? this.http.patch(`${this.api}/drivers/${this.idEditando}`, datos)
      : this.http.post(`${this.api}/drivers`, datos);

    peticion.subscribe({
      next: () => {
        this.guardando = false;
        this.mostrarFormulario = false;
        this.mensaje = this.editando
          ? 'Conductor actualizado correctamente.'
          : 'Conductor registrado correctamente.';
        this.idEditando = null;
        this.cargarConductores();
      },
      error: (err) => {
        this.guardando = false;
        this.error =
          err.error?.message ||
          'No se pudo guardar el conductor. Revisa los datos.';
      },
    });
  }

  cancelarFormulario(): void {
    this.mostrarFormulario = false;
    this.idEditando = null;
    this.conductor = this.formularioVacio();
    this.error = '';
  }

  nombreCompleto(item: Driver): string {
    return `${item.nombres} ${item.apellidos || ''}`.trim();
  }
}
