
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Career } from './careers.entity';
import { Client } from '../clients/clients.entity';
import { Vehicle } from '../vehicles/vehicles.entity';

@Injectable()
export class CareersService {
  constructor(
    @InjectRepository(Career)
    private careerRepository: Repository<Career>,

    @InjectRepository(Client)
    private clientRepository: Repository<Client>,

    @InjectRepository(Vehicle)
    private vehicleRepository: Repository<Vehicle>,
  ) {}

  // LISTAR CARRERAS
  async findAll() {
    return this.careerRepository.find({
      relations: {
        cliente: true,
        vehiculo: true,
      },
      order: {
        id: 'DESC',
      },
    });
  }

  // REGISTRAR CARRERA
  async create(data: any) {
    const cliente = await this.clientRepository.findOne({
      where: {
        id: Number(data.clienteId),
      },
    });

    if (!cliente) {
      throw new NotFoundException('Cliente no encontrado');
    }

    if (!data.ubicacion?.trim()) {
      throw new BadRequestException(
        'La ubicación del cliente es obligatoria',
      );
    }

    if (!data.destino?.trim()) {
      throw new BadRequestException(
        'La segunda ubicación es obligatoria',
      );
    }

    let vehiculo: Vehicle | null = null;

    if (data.vehiculoId) {
      vehiculo = await this.vehicleRepository.findOne({
        where: {
          id: Number(data.vehiculoId),
        },
      });

      if (!vehiculo) {
        throw new NotFoundException('Vehículo no encontrado');
      }

      if (vehiculo.estado !== 'DISPONIBLE') {
        throw new BadRequestException(
          'El vehículo no está disponible',
        );
      }
    }

    const precio = Number(data.precio ?? 0);

    if (!Number.isFinite(precio) || precio < 0) {
      throw new BadRequestException('El precio no es válido');
    }

    const carrera = this.careerRepository.create({
      ubicacion: data.ubicacion.trim(),
      destino: data.destino.trim(),
      precio,
      estado: vehiculo ? 'CUBIERTA' : 'PENDIENTE',
      cliente,
      vehiculo,
    });

    // TypeORM genera automáticamente la fecha y hora
    const guardada = await this.careerRepository.save(carrera);

    if (vehiculo) {
      vehiculo.estado = 'EN_CARRERA';
      await this.vehicleRepository.save(vehiculo);
    }

    return guardada;
  }

  // ACTUALIZAR CARRERA
  async update(id: number, data: any) {
    const carrera = await this.careerRepository.findOne({
      where: { id },
    });

    if (!carrera) {
      throw new NotFoundException('Carrera no encontrada');
    }

    if (data.ubicacion !== undefined) {
      carrera.ubicacion = data.ubicacion.trim();
    }

    if (data.destino !== undefined) {
      carrera.destino = data.destino?.trim() || null;
    }

    if (data.precio !== undefined) {
      const precio = Number(data.precio);

      if (!Number.isFinite(precio) || precio < 0) {
        throw new BadRequestException('El precio no es válido');
      }

      carrera.precio = precio;
    }

    return this.careerRepository.save(carrera);
  }

  // ELIMINAR CARRERA
  async remove(id: number) {
    const carrera = await this.careerRepository.findOne({
      where: { id },
      relations: {
        vehiculo: true,
      },
    });

    if (!carrera) {
      throw new NotFoundException('Carrera no encontrada');
    }

    if (carrera.vehiculo) {
      carrera.vehiculo.estado = 'DISPONIBLE';
      await this.vehicleRepository.save(carrera.vehiculo);
    }

    await this.careerRepository.remove(carrera);

    return {
      mensaje: 'Carrera eliminada correctamente',
    };
  }
}

