
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssociatesController } from './associates.controller';
import { AssociatesService } from './associates.service';
import { Associate } from './associates.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Associate])],
  controllers: [AssociatesController],
  providers: [AssociatesService],
  exports: [TypeOrmModule],
})
export class AssociatesModule {}
