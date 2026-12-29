
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Vehicle } from '../vehicles/vehicles.entity';

@Entity('drivers')
export class Driver {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 100 })
  nombres!: string;

  @Column({ length: 100, nullable: true })
  apellidos?: string;

  @Column({ length: 10, unique: true })
  cedula!: string;

  @Column({ length: 20, nullable: true })
  telefono?: string;

  @Column({ type: 'text', nullable: true })
  direccion?: string;

  @Column({ length: 50, nullable: true })
  licencia?: string;

  @ManyToOne(() => Vehicle, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'vehiculoId' })
  vehiculo?: Vehicle | null;

  @Column({ default: true })
  estado!: boolean;
}
