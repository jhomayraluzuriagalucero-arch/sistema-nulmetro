
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { VehiclesController } from './vehicles.controller';
import { VehiclesService } from './vehicles.service';
import { Vehicle } from './vehicles.entity';
import { Brand } from '../brands/brands.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Vehicle, Brand]),
  ],
  controllers: [VehiclesController],
  providers: [VehiclesService],
  exports: [TypeOrmModule],
})
export class VehiclesModule {}