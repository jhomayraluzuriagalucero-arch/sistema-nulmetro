import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';

import { Vehicle } from './vehicles.entity';
import { Brand } from '../brands/brands.entity';

type VehicleInput = Partial<Vehicle> & {
  marcaId?: number;
};

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(Vehicle)
    private vehicleRepository: Repository<Vehicle>,

    @InjectRepository(Brand)
    private brandRepository: Repository<Brand>,
  ) {}

  // LISTAR VEHÍCULOS
  async findAll() {
    return this.vehicleRepository.find({
      relations: {
        marca: true,
      },
      order: {
        unidad: 'ASC',
      },
    });
  }

  // BUSCAR VEHÍCULO
  async findOne(id: number) {
    const vehicle = await this.vehicleRepository.findOne({
      where: { id },
      relations: {
        marca: true,
      },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehículo no encontrado');
    }

    return vehicle;
  }

  // REGISTRAR VEHÍCULO
  async create(data: VehicleInput) {
    if (
      !data.unidad ||
      data.unidad <= 0 ||
      !data.placa?.trim() ||
      !data.modelo?.trim() ||
      !data.marcaId ||
      !data.anio ||
      !data.combustible?.trim()
    ) {
      throw new BadRequestException(
        'Completa todos los datos del vehículo',
      );
    }

    const marca = await this.brandRepository.findOne({
      where: { id: Number(data.marcaId) },
    });

    if (!marca) {
      throw new BadRequestException(
        'La marca seleccionada no existe',
      );
    }

    const placa = data.placa.trim().toUpperCase();

    const existente = await this.vehicleRepository.findOne({
      where: [
        { unidad: data.unidad },
        { placa },
      ],
    });

    if (existente) {
      throw new BadRequestException(
        'La unidad o placa ya están registradas',
      );
    }

    const vehicle = this.vehicleRepository.create({
      unidad: Number(data.unidad),
      marca,
      modelo: data.modelo.trim(),
      placa,
      anio: Number(data.anio),
      combustible: data.combustible,
      estado: 'DISPONIBLE',
    });

    return this.vehicleRepository.save(vehicle);
  }

  // ACTUALIZAR VEHÍCULO
  async update(id: number, data: VehicleInput) {
    const vehicle = await this.findOne(id);

    if (vehicle.estado === 'EN_CARRERA') {
      throw new BadRequestException(
        'No se puede modificar un vehículo que está en carrera',
      );
    }

    // Comprobar unidad duplicada
    if (data.unidad !== undefined) {
      if (data.unidad <= 0) {
        throw new BadRequestException(
          'Número de unidad inválido',
        );
      }

      const unidadExistente = await this.vehicleRepository.findOne({
        where: {
          unidad: data.unidad,
          id: Not(id),
        },
      });

      if (unidadExistente) {
        throw new BadRequestException(
          'El número de unidad ya está registrado',
        );
      }

      vehicle.unidad = Number(data.unidad);
    }

    // Comprobar placa duplicada
    if (data.placa !== undefined) {
      const placa = data.placa.trim().toUpperCase();

      const placaExistente = await this.vehicleRepository.findOne({
        where: {
          placa,
          id: Not(id),
        },
      });

      if (placaExistente) {
        throw new BadRequestException(
          'La placa ya está registrada',
        );
      }

      vehicle.placa = placa;
    }

    // Actualizar marca
    if (data.marcaId !== undefined) {
      const marca = await this.brandRepository.findOne({
        where: { id: Number(data.marcaId) },
      });

      if (!marca) {
        throw new BadRequestException('Marca no encontrada');
      }

      vehicle.marca = marca;
    }

    if (data.modelo !== undefined) {
      vehicle.modelo = data.modelo.trim();
    }

    if (data.anio !== undefined) {
      vehicle.anio = Number(data.anio);
    }

    if (data.combustible !== undefined) {
      vehicle.combustible = data.combustible;
    }

    return this.vehicleRepository.save(vehicle);
  }

  // CAMBIAR ESTADO DEL VEHÍCULO
  async cambiarEstado(id: number, estado: string) {
    const vehicle = await this.findOne(id);

    if (!['DISPONIBLE', 'EN_CARRERA'].includes(estado)) {
      throw new BadRequestException('Estado no válido');
    }

    vehicle.estado = estado;

    return this.vehicleRepository.save(vehicle);
  }



  // ELIMINAR VEHÍCULO
  async remove(id: number) {
    const vehicle = await this.findOne(id);

    if (vehicle.estado === 'EN_CARRERA') {
      throw new BadRequestException(
        'No se puede eliminar un vehículo que está en carrera',
      );
    }

    await this.vehicleRepository.remove(vehicle);

    return {
      mensaje: 'Vehículo eliminado correctamente',
    };
  }
}