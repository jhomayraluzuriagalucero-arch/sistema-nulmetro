
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';

import { Driver } from './drivers.entity';
import { Vehicle } from '../vehicles/vehicles.entity';

type DriverInput = Partial<Driver> & {
  vehiculoId?: number | null;
};

@Injectable()
export class DriversService {
  constructor(
    @InjectRepository(Driver)
    private driverRepository: Repository<Driver>,

    @InjectRepository(Vehicle)
    private vehicleRepository: Repository<Vehicle>,
  ) {}

  // LISTAR CONDUCTORES
  async findAll() {
    return this.driverRepository.find({
      relations: { vehiculo: true },
      order: { id: 'DESC' },
    });
  }

  // BUSCAR CONDUCTOR
  async findOne(id: number) {
    const driver = await this.driverRepository.findOne({
      where: { id },
      relations: { vehiculo: true },
    });

    if (!driver) {
      throw new NotFoundException('Conductor no encontrado');
    }

    return driver;
  }

  // CREAR CONDUCTOR
  async create(data: DriverInput) {
    if (!data.nombres?.trim() || !data.cedula?.trim()) {
      throw new BadRequestException('Completa los datos obligatorios');
    }

    const cedula = data.cedula.trim();

    if (!/^\d{10}$/.test(cedula)) {
      throw new BadRequestException('La cédula debe tener 10 dígitos');
    }

    const existe = await this.driverRepository.findOne({
      where: { cedula },
    });

    if (existe) {
      throw new BadRequestException('La cédula ya está registrada');
    }

    let vehiculo: Vehicle | null = null;

    if (data.vehiculoId) {
      vehiculo = await this.vehicleRepository.findOne({
        where: { id: Number(data.vehiculoId) },
      });

      if (!vehiculo) {
        throw new BadRequestException('Vehículo no encontrado');
      }
    }

    const driver = this.driverRepository.create({
      nombres: data.nombres.trim(),
      apellidos: data.apellidos?.trim(),
      cedula,
      telefono: data.telefono,
      direccion: data.direccion,
      licencia: data.licencia,
      vehiculo,
      estado: data.estado ?? true,
    });

    return this.driverRepository.save(driver);
  }

  // EDITAR CONDUCTOR
  async update(id: number, data: DriverInput) {
    const driver = await this.findOne(id);

    if (data.cedula !== undefined) {
      const cedula = data.cedula.trim();

      if (!/^\d{10}$/.test(cedula)) {
        throw new BadRequestException('La cédula debe tener 10 dígitos');
      }

      const existe = await this.driverRepository.findOne({
        where: { cedula, id: Not(id) },
      });

      if (existe) {
        throw new BadRequestException('La cédula ya está registrada');
      }

      driver.cedula = cedula;
    }

    if (data.nombres !== undefined) driver.nombres = data.nombres.trim();
    if (data.apellidos !== undefined) driver.apellidos = data.apellidos?.trim();
    if (data.telefono !== undefined) driver.telefono = data.telefono;
    if (data.direccion !== undefined) driver.direccion = data.direccion;
    if (data.licencia !== undefined) driver.licencia = data.licencia;
    if (data.estado !== undefined) driver.estado = data.estado;

    if (data.vehiculoId !== undefined) {
      if (data.vehiculoId === null) {
        driver.vehiculo = null;
      } else {
        const vehiculo = await this.vehicleRepository.findOne({
          where: { id: Number(data.vehiculoId) },
        });

        if (!vehiculo) {
          throw new BadRequestException('Vehículo no encontrado');
        }

        driver.vehiculo = vehiculo;
      }
    }

    return this.driverRepository.save(driver);
  }

  // ELIMINAR CONDUCTOR
  async remove(id: number) {
    const driver = await this.findOne(id);

    await this.driverRepository.remove(driver);

    return { mensaje: 'Conductor eliminado correctamente' };
  }
}
