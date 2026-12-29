
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface ShiftType {
  id: number;
  nombre: string;
}

@Component({
  selector: 'app-shift-types',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './shift-types.html',
  styleUrl: './shift-types.scss',
})
export class ShiftTypes implements OnInit {
  private api = 'http://localhost:3001/api/shift-types';

  tipos: ShiftType[] = [];
  nombre = '';

  idEditando: number | null = null;
  editando = false;
  guardando = false;

  mensaje = '';
  error = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarTipos();
  }

  cargarTipos(): void {
    this.http.get<ShiftType[]>(this.api).subscribe({
      next: (data) => {
        this.tipos = data || [];
      },
      error: () => {
        this.error = 'No se pudieron cargar los tipos de turnos.';
      },
    });
  }

  guardarTipo(): void {
    this.mensaje = '';
    this.error = '';

    if (!this.nombre.trim()) {
      this.error = 'Ingresa el nombre del tipo de turno.';
      return;
    }

    this.guardando = true;

    const datos = { nombre: this.nombre.trim() };

    const peticion = this.editando && this.idEditando !== null
      ? this.http.patch(`${this.api}/${this.idEditando}`, datos)
      : this.http.post(this.api, datos);

    peticion.subscribe({
      next: () => {
        this.guardando = false;
        this.nombre = '';
        this.idEditando = null;
        this.editando = false;
        this.mensaje = 'Tipo de turno guardado correctamente.';
        this.cargarTipos();
      },
      error: (err) => {
        this.guardando = false;
        this.error =
          err.error?.message || 'No se pudo guardar el tipo de turno.';
      },
    });
  }

  editarTipo(tipo: ShiftType): void {
    this.idEditando = tipo.id;
    this.nombre = tipo.nombre;
    this.editando = true;
    this.mensaje = '';
    this.error = '';
  }

  cancelarEdicion(): void {
    this.nombre = '';
    this.idEditando = null;
    this.editando = false;
    this.mensaje = '';
    this.error = '';
  }

  eliminarTipo(tipo: ShiftType): void {
    const confirmar = confirm(
      `¿Deseas eliminar el tipo de turno "${tipo.nombre}"?`,
    );

    if (!confirmar) return;

    this.http.delete(`${this.api}/${tipo.id}`).subscribe({
      next: () => {
        this.mensaje = 'Tipo de turno eliminado correctamente.';

        if (this.idEditando === tipo.id) {
          this.cancelarEdicion();
        }

        this.cargarTipos();
      },
      error: (err) => {
        this.error =
          err.error?.message || 'No se pudo eliminar el tipo de turno.';
      },
    });
  }
}
