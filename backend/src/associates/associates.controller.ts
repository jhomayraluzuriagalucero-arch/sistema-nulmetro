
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

import { AssociatesService } from './associates.service';

@Controller('associates')
export class AssociatesController {
  constructor(
    private readonly associatesService: AssociatesService,
  ) {}

  @Get()
  findAll() {
    return this.associatesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.associatesService.findOne(id);
  }

  @Post()
  create(@Body() data: any) {
    return this.associatesService.create(data);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: any,
  ) {
    return this.associatesService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.associatesService.remove(id);
  }
}
