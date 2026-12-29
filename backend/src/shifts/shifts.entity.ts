import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Driver } from '../drivers/drivers.entity';
import { Vehicle } from '../vehicles/vehicles.entity';
import { ShiftType } from '../shift-types/shift-types.entity';

@Entity('shifts')
export class Shift {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'date' })
  fecha!: string;

  @Column({ type: 'time' })
  horaInicio!: string;

  @Column({ type: 'time' })
  horaFin!: string;

  @Column({ length: 30, default: 'PROGRAMADO' })
  estado!: string;

  @ManyToOne(() => Driver, { nullable: false })
  @JoinColumn({ name: 'driverId' })
  conductor!: Driver;

  @ManyToOne(() => Vehicle, { nullable: false })
  @JoinColumn({ name: 'vehicleId' })
  vehiculo!: Vehicle;

  @ManyToOne(() => ShiftType, { nullable: false })
  @JoinColumn({ name: 'shiftTypeId' })
  tipoTurno!: ShiftType;
}