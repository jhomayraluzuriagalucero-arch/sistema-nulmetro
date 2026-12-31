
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
  clientesFiltrados: any[] = [];
  vehiculos: any[] = [];
  carreras: any[] = [];

  busquedaCliente = '';
  abrirListaClientes = false;

  mensaje = '';
  error = '';
  guardando = false;

  vehiculoArrastrado: any = null;
  actualizandoVehiculo = false;

  // DATOS DE LA CARRERA
  carrera = {
    ubicacion: '',
    destino: '',
    precio: 0,
    clienteId: '',
    vehiculoId: '',
  };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarClientes();
    this.cargarVehiculos();
    this.cargarCarreras();
  }

  // =========================
  // CLIENTES
  // =========================

  cargarClientes(): void {
    this.http.get<any[]>(`${this.api}/clients`).subscribe({
      next: data => {
        this.clientes = data || [];
        this.clientesFiltrados = [...this.clientes];
      },
      error: () => {
        this.error = 'No se pudieron cargar los clientes.';
      },
    });
  }

  normalizar(texto: string): string {
    return String(texto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  filtrarClientes(): void {
    const texto = this.normalizar(this.busquedaCliente);

    if (!texto) {
      this.clientesFiltrados = [...this.clientes];
      return;
    }

    this.clientesFiltrados = this.clientes.filter(cliente => {
      const nombre = this.normalizar(
        `${cliente.nombre ?? ''} ${cliente.apellido ?? ''}`
      );

      return nombre.includes(texto);
    });
  }

  mostrarClientes(): void {
    this.abrirListaClientes = !this.abrirListaClientes;

    if (this.abrirListaClientes) {
      this.busquedaCliente = '';
      this.clientesFiltrados = [...this.clientes];
    }
  }

  seleccionarCliente(cliente: any): void {
    this.carrera.clienteId = String(cliente.id);
    this.busquedaCliente = this.nombreCliente(cliente);
    this.clientesFiltrados = [...this.clientes];
    this.abrirListaClientes = false;
  }

  quitarCliente(): void {
    this.carrera.clienteId = '';
    this.busquedaCliente = '';
    this.clientesFiltrados = [...this.clientes];
    this.abrirListaClientes = true;
  }

  nombreCliente(c: any): string {
    if (!c) return 'Sin cliente';

    return `${c.nombre ?? ''} ${c.apellido ?? ''}`.trim()
      || c.nombres
      || 'Sin nombre';
  }

  // =========================
  // VEHÍCULOS
  // =========================

  cargarVehiculos(): void {
    this.http.get<any[]>(`${this.api}/vehicles`).subscribe({
      next: data => {
        this.vehiculos = data || [];
      },
      error: () => {
        this.error = 'No se pudieron cargar los vehículos.';
      },
    });
  }

  get vehiculosDisponibles(): any[] {
    return this.vehiculos.filter(
      v => String(v.estado).toUpperCase() === 'DISPONIBLE'
    );
  }

  get vehiculosEnCarrera(): any[] {
    return this.vehiculos.filter(
      v => String(v.estado).toUpperCase() === 'EN_CARRERA'
    );
  }

  nombreVehiculo(v: any): string {
    if (!v) return 'Sin vehículo';

    return `Unidad ${v.unidad ?? ''} - ${v.placa ?? v.matricula ?? ''}`.trim();
  }

  // =========================
  // CARRERAS
  // =========================

  cargarCarreras(): void {
    this.http.get<any[]>(`${this.api}/careers`).subscribe({
      next: data => {
        this.carreras = (data || []).sort((a, b) => {
          return new Date(b.fecha || 0).getTime() -
                 new Date(a.fecha || 0).getTime();
        });
      },
      error: () => {
        this.error = 'No se pudieron cargar las carreras.';
      },
    });
  }

  get totalCarreras(): number {
    return this.carreras.length;
  }

  // FORMATEAR FECHA Y HORA
  formatearFecha(fecha: string | Date | null): string {
    if (!fecha) return 'Sin fecha';

    const valor = new Date(fecha);

    if (isNaN(valor.getTime())) return 'Fecha no válida';

    return new Intl.DateTimeFormat('es-EC', {
      timeZone: 'America/Guayaquil',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(valor);
  }

  formatearHora(fecha: string | Date | null): string {
    if (!fecha) return 'Sin hora';

    const valor = new Date(fecha);

    if (isNaN(valor.getTime())) return 'Hora no válida';

    return new Intl.DateTimeFormat('es-EC', {
      timeZone: 'America/Guayaquil',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(valor);
  }

  // REGISTRAR CARRERA
  registrarCarrera(): void {
    this.mensaje = '';
    this.error = '';

    if (
      !this.carrera.ubicacion.trim() ||
      !this.carrera.destino.trim() ||
      !this.carrera.clienteId
    ) {
      this.error =
        'Completa las dos ubicaciones y selecciona un cliente.';
      return;
    }

    const precio = Number(this.carrera.precio);

    if (!Number.isFinite(precio) || precio < 0) {
      this.error = 'Ingresa un precio válido.';
      return;
    }

    const datos: any = {
      ubicacion: this.carrera.ubicacion.trim(),
      destino: this.carrera.destino.trim(),
      precio,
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
      error: err => {
        this.error =
          err.error?.message || 'No se pudo registrar la carrera.';

        this.guardando = false;
      },
    });
  }

  // EDITAR PRECIO
  editarPrecio(item: any): void {
    const nuevoPrecio = prompt(
      `Nuevo precio para ${this.nombreCliente(item.cliente)}:`,
      String(item.precio ?? 0)
    );

    if (nuevoPrecio === null) return;

    const precio = Number(nuevoPrecio);

    if (
      nuevoPrecio.trim() === '' ||
      !Number.isFinite(precio) ||
      precio < 0
    ) {
      this.error = 'Ingresa un precio válido.';
      return;
    }

    this.http.patch(
      `${this.api}/careers/${item.id}`,
      { precio }
    ).subscribe({
      next: () => {
        this.mensaje = 'Precio actualizado correctamente.';
        this.error = '';
        this.cargarCarreras();
      },
      error: () => {
        this.error = 'No se pudo actualizar el precio.';
      },
    });
  }

  // ELIMINAR CARRERA
  eliminarCarrera(id: number): void {
    if (!confirm('¿Deseas eliminar esta carrera?')) return;

    this.http.delete(`${this.api}/careers/${id}`).subscribe({
      next: () => {
        this.mensaje = 'Carrera eliminada correctamente.';
        this.error = '';

        this.cargarCarreras();
        this.cargarVehiculos();
      },
      error: () => {
        this.error = 'No se pudo eliminar la carrera.';
      },
    });
  }

  // =========================
  // ARRASTRAR VEHÍCULOS
  // =========================

  arrastrarVehiculo(vehiculo: any): void {
    if (!this.actualizandoVehiculo) {
      this.vehiculoArrastrado = vehiculo;
    }
  }

  permitirSoltar(event: DragEvent): void {
    event.preventDefault();
  }

  soltarVehiculo(estado: string): void {
    const vehiculo = this.vehiculoArrastrado;

    if (!vehiculo || this.actualizandoVehiculo) return;

    if (vehiculo.estado === estado) {
      this.vehiculoArrastrado = null;
      return;
    }

    this.actualizandoVehiculo = true;

    this.http.patch(
      `${this.api}/vehicles/${vehiculo.id}/estado`,
      { estado }
    ).subscribe({
      next: () => {
        this.mensaje =
          `Unidad ${vehiculo.unidad} actualizada correctamente.`;

        this.error = '';
        this.vehiculoArrastrado = null;
        this.actualizandoVehiculo = false;

        this.cargarVehiculos();
      },
      error: err => {
        this.error =
          err.error?.message || 'No se pudo cambiar el estado.';

        this.vehiculoArrastrado = null;
        this.actualizandoVehiculo = false;
      },
    });
  }

  // =========================
  // LIMPIAR FORMULARIO
  // =========================

  limpiarFormulario(): void {
    this.carrera = {
      ubicacion: '',
      destino: '',
      precio: 0,
      clienteId: '',
      vehiculoId: '',
    };

    this.busquedaCliente = '';
    this.clientesFiltrados = [...this.clientes];
    this.abrirListaClientes = false;

    this.mensaje = '';
    this.error = '';
  }
}
