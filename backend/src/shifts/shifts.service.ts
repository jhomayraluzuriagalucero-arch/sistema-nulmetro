import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Shift } from './shifts.entity';
import { Driver } from '../drivers/drivers.entity';
import { Vehicle } from '../vehicles/vehicles.entity';
import { ShiftType } from '../shift-types/shift-types.entity';

@Injectable()
export class ShiftsService {
  constructor(
    @InjectRepository(Shift)
    private shiftRepository: Repository<Shift>,

    @InjectRepository(Driver)
    private driverRepository: Repository<Driver>,

    @InjectRepository(Vehicle)
    private vehicleRepository: Repository<Vehicle>,

    @InjectRepository(ShiftType)
    private shiftTypeRepository: Repository<ShiftType>,
  ) {}

  async findAll() {
    return this.shiftRepository.find({
      relations: {
        conductor: true,
        vehiculo: true,
        tipoTurno: true,
      },
      order: { fecha: 'DESC', id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const turno = await this.shiftRepository.findOne({
      where: { id },
      relations: {
        conductor: true,
        vehiculo: true,
        tipoTurno: true,
      },
    });

    if (!turno) {
      throw new NotFoundException('Turno no encontrado');
    }

    return turno;
  }

  async create(data: any) {
    const conductor = await this.driverRepository.findOne({
      where: { id: Number(data.driverId) },
    });

    if (!conductor) {
      throw new BadRequestException('El conductor no existe');
    }

    const vehiculo = await this.vehicleRepository.findOne({
      where: { id: Number(data.vehicleId) },
    });

    if (!vehiculo) {
      throw new BadRequestException('El vehículo no existe');
    }

    const tipoTurno = await this.shiftTypeRepository.findOne({
      where: { id: Number(data.shiftTypeId) },
    });

    if (!tipoTurno) {
      throw new BadRequestException('El tipo de turno no existe');
    }

    if (
      !data.fecha ||
      !data.horaInicio ||
      !data.horaFin ||
      data.horaInicio >= data.horaFin
    ) {
      throw new BadRequestException('Revisa la fecha y las horas del turno');
    }

    const turno = this.shiftRepository.create({
      fecha: data.fecha,
      horaInicio: data.horaInicio,
      horaFin: data.horaFin,
      estado: data.estado || 'PROGRAMADO',
      conductor,
      vehiculo,
      tipoTurno,
    });

    return this.shiftRepository.save(turno);
  }

  async update(id: number, data: any) {
    const turno = await this.findOne(id);

    if (data.driverId !== undefined) {
      const conductor = await this.driverRepository.findOne({
        where: { id: Number(data.driverId) },
      });

      if (!conductor) {
        throw new BadRequestException('El conductor no existe');
      }

      turno.conductor = conductor;
    }

    if (data.vehicleId !== undefined) {
      const vehiculo = await this.vehicleRepository.findOne({
        where: { id: Number(data.vehicleId) },
      });

      if (!vehiculo) {
        throw new BadRequestException('El vehículo no existe');
      }

      turno.vehiculo = vehiculo;
    }

    if (data.shiftTypeId !== undefined) {
      const tipoTurno = await this.shiftTypeRepository.findOne({
        where: { id: Number(data.shiftTypeId) },
      });

      if (!tipoTurno) {
        throw new BadRequestException('El tipo de turno no existe');
      }

      turno.tipoTurno = tipoTurno;
    }

    if (data.fecha !== undefined) turno.fecha = data.fecha;
    if (data.horaInicio !== undefined) turno.horaInicio = data.horaInicio;
    if (data.horaFin !== undefined) turno.horaFin = data.horaFin;
    if (data.estado !== undefined) turno.estado = data.estado;

    if (turno.horaInicio >= turno.horaFin) {
      throw new BadRequestException('La hora de fin debe ser posterior a la de inicio');
    }

    return this.shiftRepository.save(turno);
  }

  async remove(id: number) {
    const turno = await this.findOne(id);
    await this.shiftRepository.remove(turno);

    return { mensaje: 'Turno eliminado correctamente' };
  }
}