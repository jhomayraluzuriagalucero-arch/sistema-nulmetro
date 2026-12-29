
import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-careers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './careers.html',
  styleUrl: './careers.scss',
})
export class Careers implements OnInit {

  private api = 'http://localhost:3001/api';

  clientes: any[] = [];
  vehiculos: any[] = [];
  carreras: any[] = [];

  mensaje = '';
  error = '';
  guardando = false;

  vehiculoArrastrado: any = null;
  actualizandoVehiculo = false;

  carrera = {
    ubicacion: '',
    sector: '',
    descripcion: '',
    precio: 0,
    clienteId: '',
    vehiculoId: '',
  };

  sectores = [
    'Norte',
    'Sur',
    'Centro',
    'Valle',
    'Otro',
  ];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarClientes();
    this.cargarVehiculos();
    this.cargarCarreras();
  }

  cargarClientes(): void {
    this.http.get<any[]>(`${this.api}/clients`).subscribe({
      next: (data) => {
        this.clientes = data;
      },
      error: () => {
        this.error = 'No se pudieron cargar los clientes.';
      },
    });
  }

  cargarVehiculos(): void {
    this.http.get<any[]>(`${this.api}/vehicles`).subscribe({
      next: (data) => {
        this.vehiculos = data;
      },
      error: () => {
        this.error = 'No se pudieron cargar los vehículos.';
      },
    });
  }

  cargarCarreras(): void {
    this.http.get<any[]>(`${this.api}/careers`).subscribe({
      next: (data) => {
        this.carreras = data;
      },
      error: () => {
        this.error = 'No se pudieron cargar las carreras.';
      },
    });
  }

  get vehiculosDisponibles(): any[] {
    return this.vehiculos.filter(
      (v) => v.estado === 'DISPONIBLE'
    );
  }

  get vehiculosEnCarrera(): any[] {
    return this.vehiculos.filter(
      (v) => v.estado === 'EN_CARRERA'
    );
  }

  registrarCarrera(): void {
    this.mensaje = '';
    this.error = '';

    // La descripción ya no es obligatoria
    if (
      !this.carrera.ubicacion.trim() ||
      !this.carrera.sector ||
      !this.carrera.clienteId
    ) {
      this.error = 'Completa los campos obligatorios.';
      return;
    }

    if (
      !Number.isFinite(Number(this.carrera.precio)) ||
      Number(this.carrera.precio) < 0
    ) {
      this.error = 'Ingresa un precio válido.';
      return;
    }

    const datos: any = {
      ubicacion: this.carrera.ubicacion.trim(),
      sector: this.carrera.sector,
      descripcion: this.carrera.descripcion?.trim() || null,
      precio: Number(this.carrera.precio),
      clienteId: Number(this.carrera.clienteId),
    };

    if (this.carrera.vehiculoId) {
      datos.vehiculoId = Number(this.carrera.vehiculoId);
    }

    this.guardando = true;

    this.http.post(`${this.api}/careers`, datos).subscribe({
      next: () => {
        this.mensaje = 'Carrera registrada correctamente.';
        this.limpiarFormulario();
        this.cargarCarreras();
        this.cargarVehiculos();
        this.guardando = false;
      },
      error: (err) => {
        this.error =
          err.error?.message || 'No se pudo registrar la carrera.';
        this.guardando = false;
      },
    });
  }

  editarPrecio(item: any): void {
    this.mensaje = '';
    this.error = '';

    const nuevoPrecio = prompt(
      `Ingrese el nuevo precio para la carrera de ${this.nombreCliente(item.cliente)}:`,
      String(item.precio ?? 0)
    );

    if (nuevoPrecio === null) return;

    if (nuevoPrecio.trim() === '') {
      this.error = 'Ingresa un precio.';
      return;
    }

    const precio = Number(nuevoPrecio);

    if (!Number.isFinite(precio) || precio < 0) {
      this.error = 'Ingresa un precio válido.';
      return;
    }

    this.http.patch(
      `${this.api}/careers/${item.id}`,
      { precio }
    ).subscribe({
      next: () => {
        this.mensaje = 'Precio actualizado correctamente.';
        this.cargarCarreras();
      },
      error: (err) => {
        this.error =
          err.error?.message || 'No se pudo actualizar el precio.';
      },
    });
  }

  arrastrarVehiculo(vehiculo: any): void {
    if (this.actualizandoVehiculo) return;
    this.vehiculoArrastrado = vehiculo;
  }

  permitirSoltar(event: DragEvent): void {
    event.preventDefault();
  }

  soltarVehiculo(estado: string): void {
    if (!this.vehiculoArrastrado || this.actualizandoVehiculo) {
      return;
    }

    const vehiculo = this.vehiculoArrastrado;

    if (vehiculo.estado === estado) {
      this.vehiculoArrastrado = null;
      return;
    }

    this.actualizandoVehiculo = true;
    this.mensaje = '';
    this.error = '';

    this.http.patch(
      `${this.api}/vehicles/${vehiculo.id}/estado`,
      { estado }
    ).subscribe({
      next: () => {
        this.mensaje =
          `Unidad ${vehiculo.unidad} actualizada correctamente.`;

        this.vehiculoArrastrado = null;
        this.actualizandoVehiculo = false;
        this.cargarVehiculos();
      },
      error: (err) => {
        this.error =
          err.error?.message ||
          'No se pudo cambiar el estado del vehículo.';

        this.vehiculoArrastrado = null;
        this.actualizandoVehiculo = false;
      },
    });
  }

  eliminarCarrera(id: number): void {
    if (!confirm('¿Deseas eliminar esta carrera?')) {
      return;
    }

    this.http.delete(`${this.api}/careers/${id}`).subscribe({
      next: () => {
        this.mensaje = 'Carrera eliminada correctamente.';
        this.cargarCarreras();
        this.cargarVehiculos();
      },
      error: () => {
        this.error = 'No se pudo eliminar la carrera.';
      },
    });
  }

  limpiarFormulario(): void {
    this.carrera = {
      ubicacion: '',
      sector: '',
      descripcion: '',
      precio: 0,
      clienteId: '',
      vehiculoId: '',
    };
  }

  nombreCliente(c: any): string {
    if (!c) return 'Sin cliente';
    return `${c.nombre ?? ''} ${c.apellido ?? ''}`.trim();
  }

  nombreVehiculo(v: any): string {
    if (!v) return 'Sin vehículo';
    return v.placa ?? v.matricula ?? `Vehículo ${v.id}`;
  }
}
