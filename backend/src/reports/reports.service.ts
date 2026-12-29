import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Career } from '../careers/careers.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Career)
    private careerRepository: Repository<Career>,
  ) {}

  async obtenerReporte() {
    const carreras = await this.careerRepository.find({
      relations: {
        cliente: true,
        vehiculo: true,
      },
      order: {
        id: 'DESC',
      },
    });

    return {
      total: carreras.length,
      fechaGeneracion: new Date(),
      carreras,
    };
  }
}