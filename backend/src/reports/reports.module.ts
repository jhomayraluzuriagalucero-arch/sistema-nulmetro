
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { Career } from '../careers/careers.entity';
import { Associate } from '../associates/associates.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Career,
      Associate,
    ]),
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
