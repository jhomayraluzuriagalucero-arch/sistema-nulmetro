
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { DriversController } from './drivers.controller';
import { DriversService } from './drivers.service';
import { Driver } from './drivers.entity';
import { Vehicle } from '../vehicles/vehicles.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Driver, Vehicle])],
  controllers: [DriversController],
  providers: [DriversService],
  exports: [TypeOrmModule],
})
export class DriversModule {}
