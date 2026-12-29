
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CareersController } from './careers.controller';
import { CareersService } from './careers.service';
import { Career } from './careers.entity';
import { Client } from '../clients/clients.entity';
import { Vehicle } from '../vehicles/vehicles.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Career,
      Client,
      Vehicle,
    ]),
  ],
  controllers: [CareersController],
  providers: [CareersService],
})
export class CareersModule {}
