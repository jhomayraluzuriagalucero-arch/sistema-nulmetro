
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Associate } from './associates.entity';

@Injectable()
export class AssociatesService {
  constructor(
    @InjectRepository(Associate)
    private associateRepository: Repository<Associate>,
  ) {}

  async findAll() {
    return this.associateRepository.find({
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const associate = await this.associateRepository.findOne({
      where: { id },
    });

    if (!associate) {
      throw new NotFoundException('Socio no encontrado');
    }

    return associate;
  }

  async create(data: Partial<Associate>) {
    if (!data.nombres?.trim() || !data.cedula?.trim()) {
      throw new BadRequestException(
        'Los nombres y la cédula son obligatorios',
      );
    }

    const cedula = data.cedula.trim();

    if (!/^\d{10}$/.test(cedula)) {
      throw new BadRequestException(
        'La cédula debe contener 10 dígitos',
      );
    }

    const existente = await this.associateRepository.findOne({
      where: { cedula },
    });

    if (existente) {
      throw new BadRequestException('La cédula ya está registrada');
    }

    const associate = this.associateRepository.create({
      nombres: data.nombres.trim(),
      cedula,
      numeroUnidad: Number(data.numeroUnidad ?? 0),
      rol: data.rol || 'Socio',
      fechaIngreso: data.fechaIngreso
        ? new Date(data.fechaIngreso)
        : new Date(),
      estado: true,
    });

    return this.associateRepository.save(associate);
  }

  async update(id: number, data: Partial<Associate>) {
    const associate = await this.findOne(id);

    if (data.cedula !== undefined) {
      const cedula = data.cedula.trim();

      if (!/^\d{10}$/.test(cedula)) {
        throw new BadRequestException(
          'La cédula debe contener 10 dígitos',
        );
      }

      const existente = await this.associateRepository.findOne({
        where: { cedula },
      });

      if (existente && existente.id !== id) {
        throw new BadRequestException('La cédula ya está registrada');
      }

      associate.cedula = cedula;
    }

    if (data.nombres !== undefined) {
      associate.nombres = data.nombres.trim();
    }

    if (data.numeroUnidad !== undefined) {
      associate.numeroUnidad = Number(data.numeroUnidad);
    }

    if (data.rol !== undefined) {
      associate.rol = data.rol;
    }

    if (data.fechaIngreso !== undefined) {
      associate.fechaIngreso = new Date(data.fechaIngreso);
    }

    if (data.estado !== undefined) {
      associate.estado = data.estado;
    }

    return this.associateRepository.save(associate);
  }

  async remove(id: number) {
    const associate = await this.findOne(id);

    await this.associateRepository.remove(associate);

    return {
      mensaje: 'Socio eliminado correctamente',
    };
  }
}
