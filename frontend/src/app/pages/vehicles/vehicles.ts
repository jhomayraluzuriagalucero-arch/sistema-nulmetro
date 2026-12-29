import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

interface Brand {
  id: number;
  nombre: string;
}

interface Vehicle {
  id: number;
  unidad: number;
  marca: Brand | null;
  modelo: string;
  placa: string;
  anio: number;
  combustible: string;
  estado: string;
}

@Component({
  selector: 'app-vehicles',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vehicles.html',
  styleUrl: './vehicles.scss',
})
export class Vehicles implements OnInit {

  private api = 'http://localhost:3001/api';

  vehiculos: Vehicle[] = [];
  marcas: Brand[] = [];

  paginaActual = 1;
  registrosPorPagina = 5;

  editando = false;
  idEditar: number | null = null;

  mensaje = '';
  error = '';
  guardando = false;

  formulario = {
    unidad: 0,
    marcaId: 0,
    modelo: '',
    placa: '',
    anio: new Date().getFullYear(),
    combustible: '',
  };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarMarcas();
    this.cargarVehiculos();
  }

  // CARGAR MARCAS
  cargarMarcas(): void {
    this.http.get<Brand[]>(`${this.api}/brands`).subscribe({
      next: data => {
        this.marcas = data;
      },
      error: () => {
        this.error = 'No se pudieron cargar las marcas.';
      },
    });
  }

  // CARGAR VEHÍCULOS
  cargarVehiculos(): void {
    this.http.get<Vehicle[]>(`${this.api}/vehicles`).subscribe({
      next: data => {
        this.vehiculos = data;
      },
      error: () => {
        this.error = 'No se pudieron cargar los vehículos.';
      },
    });
  }

  // PAGINACIÓN
  get vehiculosPaginados(): Vehicle[] {
    const inicio = (this.paginaActual - 1) * this.registrosPorPagina;

    return this.vehiculos.slice(
      inicio,
      inicio + this.registrosPorPagina,
    );
  }

  get totalPaginas(): number {
    return Math.max(
      1,
      Math.ceil(this.vehiculos.length / this.registrosPorPagina),
    );
  }

  get paginas(): number[] {
    return Array.from(
      { length: this.totalPaginas },
      (_, i) => i + 1,
    );
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

  // GUARDAR VEHÍCULO
  guardarVehiculo(): void {
    this.mensaje = '';
    this.error = '';

    if (
      !this.formulario.unidad ||
      !this.formulario.marcaId ||
      !this.formulario.modelo.trim() ||
      !this.formulario.placa.trim() ||
      !this.formulario.anio ||
      !this.formulario.combustible
    ) {
      this.error = 'Completa todos los campos.';
      return;
    }

    if (
      this.formulario.anio < 1900 ||
      this.formulario.anio > new Date().getFullYear() + 1
    ) {
      this.error = 'Ingresa un año válido.';
      return;
    }

    const datos = {
      ...this.formulario,
      placa: this.formulario.placa.trim().toUpperCase(),
      modelo: this.formulario.modelo.trim(),
    };

    this.guardando = true;

    const peticion =
      this.editando && this.idEditar !== null
        ? this.http.patch(
            `${this.api}/vehicles/${this.idEditar}`,
            datos,
          )
        : this.http.post(`${this.api}/vehicles`, datos);

    peticion.subscribe({
      next: () => {
        this.mensaje = this.editando
          ? 'Vehículo actualizado correctamente.'
          : 'Vehículo registrado correctamente.';

        this.limpiarFormulario();
        this.guardando = false;
        this.cargarVehiculos();
      },
      error: err => {
        this.error =
          err.error?.message || 'No se pudo guardar el vehículo.';
        this.guardando = false;
      },
    });
  }

  // EDITAR VEHÍCULO
  editarVehiculo(vehiculo: Vehicle): void {
    if (vehiculo.estado === 'EN_CARRERA') {
      this.error = 'No puedes editar un vehículo que está en carrera.';
      return;
    }

    this.editando = true;
    this.idEditar = vehiculo.id;

    this.formulario = {
      unidad: vehiculo.unidad,
      marcaId: vehiculo.marca?.id || 0,
      modelo: vehiculo.modelo || '',
      placa: vehiculo.placa,
      anio: vehiculo.anio || new Date().getFullYear(),
      combustible: vehiculo.combustible || '',
    };

    this.mensaje = '';
    this.error = '';

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ELIMINAR VEHÍCULO
  eliminarVehiculo(vehiculo: Vehicle): void {
    if (vehiculo.estado === 'EN_CARRERA') {
      this.error = 'No puedes eliminar un vehículo que está en carrera.';
      return;
    }

    if (!confirm('¿Estás seguro de eliminar este vehículo?')) {
      return;
    }

    this.http.delete(`${this.api}/vehicles/${vehiculo.id}`).subscribe({
      next: () => {
        this.mensaje = 'Vehículo eliminado correctamente.';
        this.error = '';
        this.cargarVehiculos();
      },
      error: err => {
        this.error =
          err.error?.message || 'No se pudo eliminar el vehículo.';
      },
    });
  }

  // LIMPIAR FORMULARIO
  cancelarEdicion(): void {
    this.limpiarFormulario();
  }

  limpiarFormulario(): void {
    this.editando = false;
    this.idEditar = null;

    this.formulario = {
      unidad: 0,
      marcaId: 0,
      modelo: '',
      placa: '',
      anio: new Date().getFullYear(),
      combustible: '',
    };
  }
}