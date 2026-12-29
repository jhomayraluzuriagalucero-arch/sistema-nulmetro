
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { ShiftTypesService } from './shift-types.service';

@Controller('shift-types')
export class ShiftTypesController {
  constructor(
    private readonly shiftTypesService: ShiftTypesService,
  ) {}

  @Get()
  findAll() {
    return this.shiftTypesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.shiftTypesService.findOne(id);
  }

  @Post()
  create(@Body() data: { nombre: string }) {
    return this.shiftTypesService.create(data);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: { nombre: string },
  ) {
    return this.shiftTypesService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.shiftTypesService.remove(id);
  }
}
