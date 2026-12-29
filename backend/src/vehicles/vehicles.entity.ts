import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Brand } from '../brands/brands.entity';

@Entity('vehicles')
export class Vehicle {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int' })
  unidad!: number;

  @ManyToOne(() => Brand, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'marcaId' })
  marca?: Brand | null;

  @Column({ length: 100, nullable: true })
  modelo?: string;

  @Column({ length: 20, unique: true })
  placa!: string;

  @Column({ type: 'int', nullable: true })
  anio?: number;

  @Column({ length: 30, nullable: true })
  combustible?: string;

  @Column({ default: 'DISPONIBLE' })
  estado!: string;
}