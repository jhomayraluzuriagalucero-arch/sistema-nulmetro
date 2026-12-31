
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';

import { Career } from '../careers/careers.entity';
import { Driver } from '../drivers/drivers.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Career)
    private careerRepository: Repository<Career>,

    @InjectRepository(Driver)
    private driverRepository: Repository<Driver>,
  ) {}

  async obtenerReportePorUnidad(mes: string) {
    if (!/^\d{4}-\d{2}$/.test(mes)) {
      throw new Error('El mes debe tener el formato YYYY-MM.');
    }

    const [anio, numeroMes] = mes.split('-').map(Number);

    const fechaInicio = new Date(anio, numeroMes - 1, 1);
    const fechaFin = new Date(anio, numeroMes, 1);

    const carreras = await this.careerRepository.find({
      where: {
        fecha: Between(
          fechaInicio,
          new Date(fechaFin.getTime() - 1),
        ),
      },
      relations: {
        vehiculo: true,
      },
    });

    // Excluir carreras canceladas o anuladas
    const carrerasValidas = carreras.filter((carrera) => {
      const estado = String(carrera.estado || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase();

      return !estado.includes('CANCEL')
        && !estado.includes('ANUL');
    });

    // Obtener conductores y sus vehículos asignados
    const conductores = await this.driverRepository.find({
      relations: {
        vehiculo: true,
      },
    });

    const reporte = new Map<number, any>();

    for (const carrera of carrerasValidas) {
      const vehiculo = carrera.vehiculo;

      if (!vehiculo) continue;

      const unidad = Number(vehiculo.unidad);

      if (!reporte.has(unidad)) {
        // Buscar el conductor asignado a este vehículo
        const conductor = conductores.find(
          (d) => Number(d.vehiculo?.id) === Number(vehiculo.id)
            && d.estado === true,
        );

        reporte.set(unidad, {
          conductorNombre: conductor?.nombres || 'Sin conductor',
          conductorApellido: conductor?.apellidos || '',
          unidad,
          totalCarreras: 0,
        });
      }

      reporte.get(unidad).totalCarreras++;
    }

    const resultados = Array.from(reporte.values())
      .sort((a, b) => a.unidad - b.unidad);

    return {
      mes,
      totalGeneral: resultados.reduce(
        (total, item) => total + item.totalCarreras,
        0,
      ),
      totalUnidades: resultados.length,
      unidades: resultados,
      fechaGeneracion: new Date(),
    };
  }
}
