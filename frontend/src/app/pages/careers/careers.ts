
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

  carrera = {
    ubicacion: '',
    descripcion: '',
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

  // CARGAR CLIENTES
  cargarClientes(): void {
    this.http.get<any[]>(`${this.api}/clients`).subscribe({
      next: data => {
        this.clientes = data;
        this.clientesFiltrados = [...data];
      },
      error: () => {
        this.error = 'No se pudieron cargar los clientes.';
      },
    });
  }

  // NORMALIZAR TEXTO
  normalizar(texto: string): string {
    return texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  // BUSCAR CLIENTES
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

      const apellido = this.normalizar(
        cliente.apellido ?? ''
      );

      return nombre.includes(texto) ||
             apellido.startsWith(texto);
    });
  }

  // ABRIR Y CERRAR LISTA DE CLIENTES
  mostrarClientes(): void {
    this.abrirListaClientes = !this.abrirListaClientes;

    if (this.abrirListaClientes) {
      this.busquedaCliente = '';
      this.clientesFiltrados = [...this.clientes];
    }
  }

  // SELECCIONAR CLIENTE
  seleccionarCliente(cliente: any): void {
    this.carrera.clienteId = String(cliente.id);
    this.busquedaCliente = this.nombreCliente(cliente);
    this.clientesFiltrados = [...this.clientes];
    this.abrirListaClientes = false;
  }

  // CAMBIAR CLIENTE
  quitarCliente(): void {
    this.carrera.clienteId = '';
    this.busquedaCliente = '';
    this.clientesFiltrados = [...this.clientes];
    this.abrirListaClientes = true;
  }

  // CARGAR VEHÍCULOS
  cargarVehiculos(): void {
    this.http.get<any[]>(`${this.api}/vehicles`).subscribe({
      next: data => {
        this.vehiculos = data;
      },
      error: () => {
        this.error = 'No se pudieron cargar los vehículos.';
      },
    });
  }

  // CARGAR CARRERAS
  cargarCarreras(): void {
    this.http.get<any[]>(`${this.api}/careers`).subscribe({
      next: data => {
        this.carreras = data;
      },
      error: () => {
        this.error = 'No se pudieron cargar las carreras.';
      },
    });
  }

  // VEHÍCULOS DISPONIBLES
  get vehiculosDisponibles(): any[] {
    return this.vehiculos.filter(
      v => v.estado === 'DISPONIBLE'
    );
  }

  // VEHÍCULOS EN CARRERA
  get vehiculosEnCarrera(): any[] {
    return this.vehiculos.filter(
      v => v.estado === 'EN_CARRERA'
    );
  }

  // TOTAL DE CARRERAS
  get totalCarreras(): number {
    return this.carreras.length;
  }

  // REGISTRAR CARRERA
  registrarCarrera(): void {
    this.mensaje = '';
    this.error = '';

    if (
      !this.carrera.ubicacion.trim() ||
      !this.carrera.clienteId
    ) {
      this.error = 'Completa la ubicación y selecciona un cliente.';
      return;
    }

    const precio = Number(this.carrera.precio);

    if (!Number.isFinite(precio) || precio < 0) {
      this.error = 'Ingresa un precio válido.';
      return;
    }

    const datos: any = {
      ubicacion: this.carrera.ubicacion.trim(),
      descripcion: this.carrera.descripcion.trim() || null,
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

  // ARRASTRAR VEHÍCULOS
  arrastrarVehiculo(vehiculo: any): void {
    if (!this.actualizandoVehiculo) {
      this.vehiculoArrastrado = vehiculo;
    }
  }

  // PERMITIR SOLTAR VEHÍCULOS
  permitirSoltar(event: DragEvent): void {
    event.preventDefault();
  }

  // CAMBIAR ESTADO DEL VEHÍCULO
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

  // LIMPIAR FORMULARIO
  limpiarFormulario(): void {
    this.carrera = {
      ubicacion: '',
      descripcion: '',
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

  // NOMBRE DEL CLIENTE
  nombreCliente(c: any): string {
    if (!c) return 'Sin cliente';

    return `${c.nombre ?? ''} ${c.apellido ?? ''}`.trim();
  }

  // NOMBRE DEL VEHÍCULO
  nombreVehiculo(v: any): string {
    if (!v) return 'Sin vehículo';

    return `Unidad ${v.unidad ?? ''} - ${v.placa ?? v.matricula ?? ''}`.trim();
  }
}
