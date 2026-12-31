
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';

import { Client } from '../clients/clients.entity';
import { Vehicle } from '../vehicles/vehicles.entity';

@Entity('careers')
export class Career {

  @PrimaryGeneratedColumn()
  id!: number;

  // Ubicación del cliente
  @Column({ type: 'varchar', length: 200 })
  ubicacion!: string;

  // Segunda ubicación
  @Column({ type: 'varchar', length: 200, nullable: true })
  destino?: string | null;

  // Sector opcional
  @Column({ type: 'varchar', length: 100, nullable: true })
  sector?: string | null;

  // Precio
  @Column({ type: 'double precision' })
  precio!: number;

  // Estado
  @Column({ default: 'PENDIENTE' })
  estado!: string;

  // Fecha y hora automáticas al registrar
  @CreateDateColumn({ type: 'timestamp' })
  fecha!: Date;

  @ManyToOne(() => Client, { nullable: false })
  cliente!: Client;

  @ManyToOne(() => Vehicle, {
    nullable: true,
  })
  vehiculo?: Vehicle | null;
}
