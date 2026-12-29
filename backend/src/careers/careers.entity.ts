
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

  @Column({ type: 'varchar', length: 200 })
  ubicacion!: string;

  @Column({ type: 'varchar', length: 100 })
  sector!: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  descripcion?: string;

  @Column({ type: 'double precision' })
  precio!: number;

  @Column({ default: 'PENDIENTE' })
  estado!: string;

  @CreateDateColumn()
  fecha!: Date;

  @ManyToOne(() => Client, { nullable: false })
  cliente!: Client;

  @ManyToOne(() => Vehicle, {
    nullable: true,
  })
  vehiculo?: Vehicle | null;
}
