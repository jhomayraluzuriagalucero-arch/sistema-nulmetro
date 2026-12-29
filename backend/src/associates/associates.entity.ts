
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('associates')
export class Associate {

  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 150 })
  nombres!: string;

  @Column({ length: 10, unique: true })
  cedula!: string;

  @Column({ type: 'int', default: 0 })
  numeroUnidad!: number;

  @Column({ length: 50, default: 'Socio' })
  rol!: string;

  @CreateDateColumn({ type: 'date' })
  fechaIngreso!: Date;

  @Column({ default: true })
  estado!: boolean;

}

