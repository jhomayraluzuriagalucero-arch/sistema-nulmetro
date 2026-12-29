
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';

import { Role } from './roles.entity';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) {}

  // LISTAR ROLES
  async findAll() {
    return this.roleRepository.find({
      order: { id: 'ASC' },
    });
  }

  // BUSCAR ROL
  async findOne(id: number) {
    const role = await this.roleRepository.findOne({
      where: { id },
    });

    if (!role) {
      throw new NotFoundException('Rol no encontrado');
    }

    return role;
  }

  // CREAR ROL
  async create(data: { nombre: string }) {
    const nombre = data.nombre?.trim();

    if (!nombre) {
      throw new BadRequestException('Ingresa el nombre del rol');
    }

    const existente = await this.roleRepository.findOne({
      where: { nombre },
    });

    if (existente) {
      throw new BadRequestException('Este rol ya está registrado');
    }

    const role = this.roleRepository.create({ nombre });

    return this.roleRepository.save(role);
  }

  // EDITAR ROL
  async update(id: number, data: { nombre: string }) {
    const role = await this.findOne(id);
    const nombre = data.nombre?.trim();

    if (!nombre) {
      throw new BadRequestException('Ingresa el nombre del rol');
    }

    const existente = await this.roleRepository.findOne({
      where: {
        nombre,
        id: Not(id),
      },
    });

    if (existente) {
      throw new BadRequestException('Este nombre ya está registrado');
    }

    role.nombre = nombre;

    return this.roleRepository.save(role);
  }

  // ELIMINAR ROL
  async remove(id: number) {
    const role = await this.findOne(id);

    await this.roleRepository.remove(role);

    return { mensaje: 'Rol eliminado correctamente' };
  }
}
