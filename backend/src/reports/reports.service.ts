
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';

import { Career } from '../careers/careers.entity';
import { Associate } from '../associates/associates.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Career)
    private careerRepository: Repository<Career>,

    @InjectRepository(Associate)
    private associateRepository: Repository<Associate>,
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
        fecha: Between(fechaInicio, new Date(fechaFin.getTime() - 1)),
      },
      relations: {
        vehiculo: true,
      },
    });

    // Excluir carreras canceladas
    const carrerasValidas = carreras.filter((carrera) => {
      const estado = String(carrera.estado || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase();

      return !estado.includes('CANCEL')
        && !estado.includes('ANUL');
    });

    const asociados = await this.associateRepository.find();

    const reporte = new Map<number, any>();

    for (const carrera of carrerasValidas) {
      const vehiculo = carrera.vehiculo;

      if (!vehiculo) continue;

      const unidad = Number(vehiculo.unidad);

      if (!reporte.has(unidad)) {
        const socio = asociados.find(
          (a) => Number(a.numeroUnidad) === unidad,
        );

        const partes = String(socio?.nombres || 'Sin socio')
          .trim()
          .split(/\s+/);

        const apellidos = partes.length > 2
          ? partes.slice(-2).join(' ')
          : '';

        const nombres = partes.length > 2
          ? partes.slice(0, -2).join(' ')
          : partes.join(' ');

        reporte.set(unidad, {
          socioNombre: nombres,
          socioApellido: apellidos,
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
