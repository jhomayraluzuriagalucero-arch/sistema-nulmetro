
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';

import { CareersService } from './careers.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('careers')
@UseGuards(JwtAuthGuard)
export class CareersController {
  constructor(
    private readonly careersService: CareersService,
  ) {}

  @Get()
  findAll() {
    return this.careersService.findAll();
  }

  @Post()
  create(@Body() data: any) {
    return this.careersService.create(data);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: any,
  ) {
    return this.careersService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.careersService.remove(id);
  }
}
