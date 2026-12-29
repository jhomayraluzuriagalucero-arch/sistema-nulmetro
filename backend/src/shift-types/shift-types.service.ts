
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';

import { ShiftType } from './shift-types.entity';

@Injectable()
export class ShiftTypesService {
  constructor(
    @InjectRepository(ShiftType)
    private shiftTypeRepository: Repository<ShiftType>,
  ) {}

  // LISTAR TIPOS DE TURNOS
  async findAll() {
    return this.shiftTypeRepository.find({
      order: { id: 'ASC' },
    });
  }

  // BUSCAR TIPO DE TURNO
  async findOne(id: number) {
    const shiftType = await this.shiftTypeRepository.findOne({
      where: { id },
    });

    if (!shiftType) {
      throw new NotFoundException('Tipo de turno no encontrado');
    }

    return shiftType;
  }

  // CREAR TIPO DE TURNO
  async create(data: { nombre: string }) {
    const nombre = data.nombre?.trim();

    if (!nombre) {
      throw new BadRequestException('Ingresa el nombre del tipo de turno');
    }

    const existente = await this.shiftTypeRepository.findOne({
      where: { nombre },
    });

    if (existente) {
      throw new BadRequestException('Este tipo de turno ya está registrado');
    }

    const shiftType = this.shiftTypeRepository.create({ nombre });

    return this.shiftTypeRepository.save(shiftType);
  }

  // ACTUALIZAR TIPO DE TURNO
  async update(id: number, data: { nombre: string }) {
    const shiftType = await this.findOne(id);
    const nombre = data.nombre?.trim();

    if (!nombre) {
      throw new BadRequestException('Ingresa el nombre del tipo de turno');
    }

    const existente = await this.shiftTypeRepository.findOne({
      where: {
        nombre,
        id: Not(id),
      },
    });

    if (existente) {
      throw new BadRequestException('Este tipo de turno ya está registrado');
    }

    shiftType.nombre = nombre;

    return this.shiftTypeRepository.save(shiftType);
  }

  // ELIMINAR TIPO DE TURNO
  async remove(id: number) {
    const shiftType = await this.findOne(id);

    await this.shiftTypeRepository.remove(shiftType);

    return {
      mensaje: 'Tipo de turno eliminado correctamente',
    };
  }
}
