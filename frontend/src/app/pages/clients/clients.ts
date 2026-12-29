
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Client, ClientData } from '../../services/client';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './clients.html',
  styleUrl: './clients.scss',
})
export class Clients implements OnInit {

  clientes: ClientData[] = [];

  formulario: ClientData = this.formularioVacio();

  buscando = '';
  editando = false;
  cargando = false;
  mensaje = '';
  error = '';

  constructor(private clientService: Client) {}

  ngOnInit(): void {
    this.listarClientes();
  }

  formularioVacio(): ClientData {
    return {
      nombre: '',
      apellido: '',
      telefono: '',
      direccion: '',
      estado: true
    };
  }

  listarClientes(): void {
    this.cargando = true;

    this.clientService.getClients().subscribe({
      next: data => {
        this.clientes = data;
        this.cargando = false;
      },
      error: () => {
        this.error = 'No se pudieron cargar los clientes.';
        this.cargando = false;
      }
    });
  }

  guardarCliente(): void {
    this.mensaje = '';
    this.error = '';

    if (
      !this.formulario.nombre.trim() ||
      !this.formulario.apellido.trim() ||
      !this.formulario.telefono.trim() ||
      !this.formulario.direccion.trim()
    ) {
      this.error = 'Completa todos los campos.';
      return;
    }

    const operacion = this.editando && this.formulario.id
      ? this.clientService.updateClient(
          this.formulario.id,
          this.formulario
        )
      : this.clientService.createClient(this.formulario);

    operacion.subscribe({
      next: () => {
        this.mensaje = this.editando
          ? 'Cliente actualizado correctamente.'
          : 'Cliente registrado correctamente.';

        this.limpiarFormulario();
        this.listarClientes();
      },
      error: () => {
        this.error = 'No se pudo guardar el cliente.';
      }
    });
  }

  editarCliente(cliente: ClientData): void {
    this.formulario = { ...cliente };
    this.editando = true;
    this.mensaje = '';
    this.error = '';
  }

  eliminarCliente(id?: number): void {
    if (id === undefined) return;

    if (confirm('¿Deseas eliminar este cliente?')) {
      this.clientService.deleteClient(id).subscribe({
        next: () => {
          this.mensaje = 'Cliente eliminado correctamente.';
          this.listarClientes();
          this.limpiarFormulario();
        },
        error: () => {
          this.error = 'No se pudo eliminar el cliente.';
        }
      });
    }
  }

  limpiarFormulario(): void {
    this.formulario = this.formularioVacio();
    this.editando = false;
  }

  get clientesFiltrados(): ClientData[] {
    const texto = this.buscando.toLowerCase();

    return this.clientes.filter(cliente =>
      `${cliente.nombre} ${cliente.apellido} ${cliente.telefono} ${cliente.direccion}`
        .toLowerCase()
        .includes(texto)
    );
  }
}
