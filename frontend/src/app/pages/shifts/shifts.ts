import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Conductor {
  id: number;
  nombres: string;
  apellidos?: string;
}

interface Vehiculo {
  id: number;
  unidad: number;
  placa: string;
}

interface TipoTurno {
  id: number;
  nombre: string;
}

interface Turno {
  id: number;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  estado: string;
  conductor: Conductor;
  vehiculo: Vehiculo;
  tipoTurno: TipoTurno;
}

@Component({
  selector: 'app-shifts',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './shifts.html',
  styleUrl: './shifts.scss',
})
export class Shifts implements OnInit {
  private api = 'http://localhost:3001/api';

  turnos: Turno[] = [];
  conductores: Conductor[] = [];
  vehiculos: Vehiculo[] = [];
  tiposTurno: TipoTurno[] = [];

  turno = {
    fecha: '',
    horaInicio: '',
    horaFin: '',
    driverId: '',
    vehicleId: '',
    shiftTypeId: '',
    estado: 'PROGRAMADO',
  };

  idEditando: number | null = null;
  editando = false;
  guardando = false;

  mensaje = '';
  error = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.http.get<Conductor[]>(`${this.api}/drivers`).subscribe({
      next: data => this.conductores = data || [],
      error: () => this.error = 'No se pudieron cargar los conductores.',
    });

    this.http.get<Vehiculo[]>(`${this.api}/vehicles`).subscribe({
      next: data => this.vehiculos = data || [],
      error: () => this.error = 'No se pudieron cargar los vehículos.',
    });

    this.http.get<TipoTurno[]>(`${this.api}/shift-types`).subscribe({
      next: data => this.tiposTurno = data || [],
      error: () => this.error = 'No se pudieron cargar los tipos de turno.',
    });

    this.cargarTurnos();
  }

  cargarTurnos(): void {
    this.http.get<Turno[]>(`${this.api}/shifts`).subscribe({
      next: data => this.turnos = data || [],
      error: () => this.error = 'No se pudieron cargar los turnos.',
    });
  }

  guardarTurno(): void {
    this.mensaje = '';
    this.error = '';

    if (
      !this.turno.fecha ||
      !this.turno.horaInicio ||
      !this.turno.horaFin ||
      !this.turno.driverId ||
      !this.turno.vehicleId ||
      !this.turno.shiftTypeId
    ) {
      this.error = 'Completa todos los campos.';
      return;
    }

    if (this.turno.horaInicio >= this.turno.horaFin) {
      this.error = 'La hora de fin debe ser posterior a la hora de inicio.';
      return;
    }

    this.guardando = true;

    const datos = {
      ...this.turno,
      driverId: Number(this.turno.driverId),
      vehicleId: Number(this.turno.vehicleId),
      shiftTypeId: Number(this.turno.shiftTypeId),
    };

    const peticion = this.editando && this.idEditando !== null
      ? this.http.patch(`${this.api}/shifts/${this.idEditando}`, datos)
      : this.http.post(`${this.api}/shifts`, datos);

    peticion.subscribe({
      next: () => {
        this.guardando = false;
        this.cancelarEdicion();
        this.mensaje = 'Turno guardado correctamente.';
        this.cargarTurnos();
      },
      error: err => {
        this.guardando = false;
        this.error = err.error?.message || 'No se pudo guardar el turno.';
      },
    });
  }

  editarTurno(item: Turno): void {
    this.idEditando = item.id;
    this.editando = true;

    this.turno = {
      fecha: item.fecha?.substring(0, 10) || '',
      horaInicio: item.horaInicio?.substring(0, 5) || '',
      horaFin: item.horaFin?.substring(0, 5) || '',
      driverId: String(item.conductor?.id || ''),
      vehicleId: String(item.vehiculo?.id || ''),
      shiftTypeId: String(item.tipoTurno?.id || ''),
      estado: item.estado,
    };

    this.mensaje = '';
    this.error = '';
  }

  cancelarEdicion(): void {
    this.idEditando = null;
    this.editando = false;

    this.turno = {
      fecha: '',
      horaInicio: '',
      horaFin: '',
      driverId: '',
      vehicleId: '',
      shiftTypeId: '',
      estado: 'PROGRAMADO',
    };
  }

  eliminarTurno(item: Turno): void {
    if (!confirm('¿Deseas eliminar este turno?')) return;

    this.http.delete(`${this.api}/shifts/${item.id}`).subscribe({
      next: () => {
        this.mensaje = 'Turno eliminado correctamente.';
        this.cargarTurnos();
      },
      error: err => {
        this.error = err.error?.message || 'No se pudo eliminar el turno.';
      },
    });
  }
}