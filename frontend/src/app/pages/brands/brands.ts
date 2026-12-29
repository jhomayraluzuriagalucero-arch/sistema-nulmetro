import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

interface Brand {
  id: number;
  nombre: string;
}

@Component({
  selector: 'app-brands',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './brands.html',
  styleUrl: './brands.scss',
})
export class Brands implements OnInit {

  private api = 'http://localhost:3001/api/brands';

  marcas: Brand[] = [];
  nombre = '';

  editando = false;
  idEditar: number | null = null;

  mensaje = '';
  error = '';
  guardando = false;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarMarcas();
  }

  cargarMarcas(): void {
    this.http.get<Brand[]>(this.api).subscribe({
      next: (data) => {
        this.marcas = data;
      },
      error: () => {
        this.error = 'No se pudieron cargar las marcas.';
      },
    });
  }

  guardarMarca(): void {
    this.mensaje = '';
    this.error = '';

    if (!this.nombre.trim()) {
      this.error = 'Ingresa el nombre de la marca.';
      return;
    }

    this.guardando = true;

    const datos = {
      nombre: this.nombre.trim(),
    };

    const peticion = this.editando && this.idEditar !== null
      ? this.http.patch(`${this.api}/${this.idEditar}`, datos)
      : this.http.post(this.api, datos);

    peticion.subscribe({
      next: () => {
        this.mensaje = this.editando
          ? 'Marca actualizada correctamente.'
          : 'Marca registrada correctamente.';

        this.limpiarFormulario();
        this.guardando = false;
        this.cargarMarcas();
      },
      error: (err) => {
        this.error = err.error?.message || 'No se pudo guardar la marca.';
        this.guardando = false;
      },
    });
  }

  editarMarca(marca: Brand): void {
    this.editando = true;
    this.idEditar = marca.id;
    this.nombre = marca.nombre;

    this.mensaje = '';
    this.error = '';

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }

  eliminarMarca(id: number): void {
    const confirmar = confirm(
      '¿Estás seguro de eliminar esta marca?',
    );

    if (!confirmar) return;

    this.http.delete(`${this.api}/${id}`).subscribe({
      next: () => {
        this.mensaje = 'Marca eliminada correctamente.';
        this.error = '';
        this.cargarMarcas();
      },
      error: (err) => {
        this.error = err.error?.message || 'No se pudo eliminar la marca.';
      },
    });
  }

  cancelarEdicion(): void {
    this.limpiarFormulario();
  }

  limpiarFormulario(): void {
    this.nombre = '';
    this.editando = false;
    this.idEditar = null;
  }
}