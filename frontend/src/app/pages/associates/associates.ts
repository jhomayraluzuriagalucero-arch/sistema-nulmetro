
import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

interface Associate {
  id: number;
  nombres: string;
  cedula: string;
  numeroUnidad: number;
  rol: string;
  fechaIngreso: string;
  estado: boolean;
}

@Component({
  selector: 'app-associates',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './associates.html',
  styleUrl: './associates.scss',
})
export class Associates implements OnInit {

  private api = 'http://localhost:3001/api/associates';

  socios: Associate[] = [];

  mostrarCrear = true;
  mostrarSocios = true;

  busqueda = '';
  editando = false;
  idEditar: number | null = null;

  mensaje = '';
  error = '';

  formulario = {
    nombres: '',
    cedula: '',
    numeroUnidad: 0,
    rol: 'Socio',
    fechaIngreso: new Date().toISOString().substring(0, 10),
  };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarSocios();
  }

  get sociosFiltrados(): Associate[] {
    const texto = this.busqueda.toLowerCase().trim();

    return this.socios.filter(socio =>
      socio.nombres.toLowerCase().includes(texto) ||
      socio.cedula.includes(texto)
    );
  }

  cargarSocios(): void {
    this.http.get<Associate[]>(this.api).subscribe({
      next: data => this.socios = data,
      error: () => this.error = 'No se pudieron cargar los socios.',
    });
  }

  guardarSocio(): void {
    this.mensaje = '';
    this.error = '';

    if (!this.formulario.nombres.trim() ||
        !/^\d{10}$/.test(this.formulario.cedula)) {
      this.error = 'Ingresa nombres y una cédula válida de 10 dígitos.';
      return;
    }

    if (this.formulario.numeroUnidad < 0) {
      this.error = 'El número de unidad no puede ser negativo.';
      return;
    }

    const datos = {
      ...this.formulario,
      nombres: this.formulario.nombres.trim(),
      cedula: this.formulario.cedula.trim(),
    };

    const peticion = this.editando && this.idEditar !== null
      ? this.http.patch(`${this.api}/${this.idEditar}`, datos)
      : this.http.post(this.api, datos);

    peticion.subscribe({
      next: () => {
        this.mensaje = this.editando
          ? 'Socio actualizado correctamente.'
          : 'Socio registrado correctamente.';

        this.limpiarFormulario();
        this.cargarSocios();
      },
      error: err => {
        this.error = err.error?.message || 'No se pudo guardar el socio.';
      },
    });
  }

  editarSocio(socio: Associate): void {
    this.editando = true;
    this.idEditar = socio.id;
    this.mostrarCrear = true;

    this.formulario = {
      nombres: socio.nombres,
      cedula: socio.cedula,
      numeroUnidad: socio.numeroUnidad,
      rol: socio.rol,
      fechaIngreso: socio.fechaIngreso
        ? socio.fechaIngreso.substring(0, 10)
        : '',
    };

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  eliminarSocio(id: number): void {
    if (!confirm('¿Estás seguro de eliminar este socio?')) return;

    this.http.delete(`${this.api}/${id}`).subscribe({
      next: () => {
        this.mensaje = 'Socio eliminado correctamente.';
        this.cargarSocios();
      },
      error: err => {
        this.error = err.error?.message || 'No se pudo eliminar el socio.';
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
      nombres: '',
      cedula: '',
      numeroUnidad: 0,
      rol: 'Socio',
      fechaIngreso: new Date().toISOString().substring(0, 10),
    };
  }
}
