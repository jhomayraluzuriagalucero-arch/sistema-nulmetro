import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { Career } from '../careers/careers.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Career])],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}