
import {
  Controller,
  Get,
  Query,
  BadRequestException,
} from '@nestjs/common';

import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
  ) {}

  @Get('careers')
  async obtenerReporte(
    @Query('mes') mes: string,
  ) {
    if (!mes || !/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) {
      throw new BadRequestException(
        'Selecciona un mes válido. Formato: YYYY-MM.',
      );
    }

    return this.reportsService.obtenerReportePorUnidad(mes);
  }
}
