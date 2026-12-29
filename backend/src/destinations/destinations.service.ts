
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Destination } from './destinations.entity';

@Injectable()
export class DestinationsService {
  constructor(
    @InjectRepository(Destination)
    private destinationRepository: Repository<Destination>,
  ) {}

  async findAll() {
    return this.destinationRepository.find({
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const destination = await this.destinationRepository.findOne({
      where: { id },
    });

    if (!destination) {
      throw new NotFoundException('Destino no encontrado');
    }

    return destination;
  }

  async create(data: Partial<Destination>) {
    if (!data.nombre?.trim()) {
      throw new BadRequestException('El nombre es obligatorio');
    }

    const destination = this.destinationRepository.create({
      nombre: data.nombre.trim(),
      sector: data.sector?.trim() || undefined,
      descripcion: data.descripcion?.trim() || undefined,
      estado: true,
    });

    return this.destinationRepository.save(destination);
  }

  async update(id: number, data: Partial<Destination>) {
    const destination = await this.findOne(id);

    if (data.nombre !== undefined) {
      if (!data.nombre.trim()) {
        throw new BadRequestException('El nombre es obligatorio');
      }
      destination.nombre = data.nombre.trim();
    }

    if (data.sector !== undefined) {
      destination.sector = data.sector.trim();
    }

    if (data.descripcion !== undefined) {
      destination.descripcion = data.descripcion.trim();
    }

    if (data.estado !== undefined) {
      destination.estado = data.estado;
    }

    return this.destinationRepository.save(destination);
  }

  async remove(id: number) {
    const destination = await this.findOne(id);

    await this.destinationRepository.remove(destination);

    return {
      mensaje: 'Destino eliminado correctamente',
    };
  }
}
