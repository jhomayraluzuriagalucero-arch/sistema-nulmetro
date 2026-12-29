
import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

interface Destination {
  id: number;
  nombre: string;
  sector?: string;
  descripcion?: string;
  estado: boolean;
}

@Component({
  selector: 'app-destinations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './destinations.html',
  styleUrl: './destinations.scss',
})
export class Destinations implements OnInit {

  private api = 'http://localhost:3001/api/destinations';

  destinos: Destination[] = [];

  editando = false;
  idEditar: number | null = null;

  mensaje = '';
  error = '';

  formulario = {
    nombre: '',
    sector: '',
    descripcion: '',
  };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarDestinos();
  }

  cargarDestinos(): void {
    this.http.get<Destination[]>(this.api).subscribe({
      next: (data) => {
        this.destinos = data;
      },
      error: () => {
        this.error = 'No se pudieron cargar los destinos.';
      },
    });
  }

  guardarDestino(): void {
    this.mensaje = '';
    this.error = '';

    if (!this.formulario.nombre.trim()) {
      this.error = 'El nombre del destino es obligatorio.';
      return;
    }

    const datos = {
      nombre: this.formulario.nombre.trim(),
      sector: this.formulario.sector.trim(),
      descripcion: this.formulario.descripcion.trim(),
    };

    const peticion =
      this.editando && this.idEditar !== null
        ? this.http.patch(`${this.api}/${this.idEditar}`, datos)
        : this.http.post(this.api, datos);

    peticion.subscribe({
      next: () => {
        this.mensaje = this.editando
          ? 'Destino actualizado correctamente.'
          : 'Destino registrado correctamente.';

        this.limpiarFormulario();
        this.cargarDestinos();
      },
      error: (err) => {
        this.error =
          err.error?.message || 'No se pudo guardar el destino.';
      },
    });
  }

  editarDestino(destino: Destination): void {
    this.editando = true;
    this.idEditar = destino.id;

    this.formulario = {
      nombre: destino.nombre,
      sector: destino.sector || '',
      descripcion: destino.descripcion || '',
    };
  }

  eliminarDestino(id: number): void {
    if (!confirm('¿Deseas eliminar este destino?')) {
      return;
    }

    this.http.delete(`${this.api}/${id}`).subscribe({
      next: () => {
        this.mensaje = 'Destino eliminado correctamente.';
        this.cargarDestinos();
      },
      error: (err) => {
        this.error =
          err.error?.message || 'No se pudo eliminar el destino.';
      },
    });
  }

  cancelarEdicion(): void {
    this.limpiarFormulario();
  }

  limpiarFormulario(): void {
    this.editando = false;
    this.idEditar = null;

    this.formulario = {
      nombre: '',
      sector: '',
      descripcion: '',
    };
  }
}
