
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Role {
  id: number;
  nombre: string;
}

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './roles.html',
  styleUrl: './roles.scss',
})
export class Roles implements OnInit {
  private api = 'http://localhost:3001/api/roles';

  roles: Role[] = [];
  nombre = '';

  idEditando: number | null = null;
  editando = false;
  guardando = false;

  mensaje = '';
  error = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarRoles();
  }

  cargarRoles(): void {
    this.http.get<Role[]>(this.api).subscribe({
      next: (data) => {
        this.roles = data || [];
      },
      error: () => {
        this.error = 'No se pudieron cargar los roles.';
      },
    });
  }

  crearRol(): void {
    this.mensaje = '';
    this.error = '';

    if (!this.nombre.trim()) {
      this.error = 'Ingresa el nombre del rol.';
      return;
    }

    this.guardando = true;

    this.http.post(this.api, {
      nombre: this.nombre.trim(),
    }).subscribe({
      next: () => {
        this.nombre = '';
        this.guardando = false;
        this.mensaje = 'Rol creado correctamente.';
        this.cargarRoles();
      },
      error: (err) => {
        this.guardando = false;
        this.error = err.error?.message || 'No se pudo crear el rol.';
      },
    });
  }

  editarRol(rol: Role): void {
    this.idEditando = rol.id;
    this.nombre = rol.nombre;
    this.editando = true;
    this.mensaje = '';
    this.error = '';
  }

  actualizarRol(): void {
    this.mensaje = '';
    this.error = '';

    if (!this.nombre.trim() || this.idEditando === null) {
      this.error = 'Ingresa el nombre del rol.';
      return;
    }

    this.guardando = true;

    this.http.patch(`${this.api}/${this.idEditando}`, {
      nombre: this.nombre.trim(),
    }).subscribe({
      next: () => {
        this.guardando = false;
        this.nombre = '';
        this.idEditando = null;
        this.editando = false;
        this.mensaje = 'Rol actualizado correctamente.';
        this.cargarRoles();
      },
      error: (err) => {
        this.guardando = false;
        this.error = err.error?.message || 'No se pudo actualizar el rol.';
      },
    });
  }

  guardarRol(): void {
    if (this.editando) {
      this.actualizarRol();
    } else {
      this.crearRol();
    }
  }

  cancelarEdicion(): void {
    this.nombre = '';
    this.idEditando = null;
    this.editando = false;
    this.error = '';
    this.mensaje = '';
  }

  eliminarRol(rol: Role): void {
    const confirmar = confirm(
      `¿Estás seguro de eliminar el rol "${rol.nombre}"?`,
    );

    if (!confirmar) return;

    this.error = '';
    this.mensaje = '';

    this.http.delete(`${this.api}/${rol.id}`).subscribe({
      next: () => {
        this.mensaje = 'Rol eliminado correctamente.';

        if (this.idEditando === rol.id) {
          this.cancelarEdicion();
        }

        this.cargarRoles();
      },
      error: (err) => {
        this.error = err.error?.message || 'No se pudo eliminar el rol.';
      },
    });
  }
}
