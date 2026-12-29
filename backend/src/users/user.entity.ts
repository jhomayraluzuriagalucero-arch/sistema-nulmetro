
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn
} from 'typeorm';

@Entity('users')
export class User {

  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 100, unique: true })
  correo!: string;

  @Column({ length: 255, select: false })
  password!: string;

  @Column({ length: 100 })
  nombres!: string;

  @Column({ length: 30, default: 'ADMIN' })
  rol!: string;

  @Column({ default: true })
  estado!: boolean;

  @CreateDateColumn()
  fechaCreacion!: Date;
}
