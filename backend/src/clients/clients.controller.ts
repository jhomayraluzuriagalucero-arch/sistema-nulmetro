
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';

import { ClientsService } from './clients.service';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
@UseGuards(JwtAuthGuard)
@Controller('clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  // Mostrar todos los clientes
  @Get()
  findAll() {
    return this.clientsService.findAll();
  }

  // Registrar un cliente
  @Post()
  create(@Body() data: any) {
    return this.clientsService.create(data);
  }

  // Actualizar un cliente
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: any,
  ) {
    return this.clientsService.update(id, data);
  }

  // Eliminar un cliente
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.clientsService.remove(id);
  }
}
