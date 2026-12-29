import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ShiftsController } from './shifts.controller';
import { ShiftsService } from './shifts.service';

import { Shift } from './shifts.entity';
import { Driver } from '../drivers/drivers.entity';
import { Vehicle } from '../vehicles/vehicles.entity';
import { ShiftType } from '../shift-types/shift-types.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Shift,
      Driver,
      Vehicle,
      ShiftType,
    ]),
  ],
  controllers: [ShiftsController],
  providers: [ShiftsService],
})
export class ShiftsModule {}