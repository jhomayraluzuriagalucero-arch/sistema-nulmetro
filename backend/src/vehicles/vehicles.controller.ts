
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Delete,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { VehiclesService } from './vehicles.service';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
@UseGuards(JwtAuthGuard)
@Controller('vehicles')
export class VehiclesController {
  constructor(
    private readonly vehiclesService: VehiclesService,
  ) {}

  // LISTAR VEHÍCULOS
  @Get()
  findAll() {
    return this.vehiclesService.findAll();
  }

  // BUSCAR VEHÍCULO
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.vehiclesService.findOne(id);
  }

  // REGISTRAR VEHÍCULO
  @Post()
  create(@Body() data: any) {
    return this.vehiclesService.create(data);
  }

  // EDITAR VEHÍCULO
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: any,
  ) {
    return this.vehiclesService.update(id, data);
  }

  // ELIMINAR VEHÍCULO
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.vehiclesService.remove(id);
  }

  // CAMBIAR ESTADO DEL VEHÍCULO
  @Patch(':id/estado')
  cambiarEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body('estado') estado: string,
  ) {
    return this.vehiclesService.cambiarEstado(id, estado);
  }

}
