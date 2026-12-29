
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ClientsModule } from './clients/clients.module';
import { CareersModule } from './careers/careers.module';
import { DestinationsModule } from './destinations/destinations.module';
import { ShiftsModule } from './shifts/shifts.module';
import { DriversModule } from './drivers/drivers.module';
import { VehiclesModule } from './vehicles/vehicles.module';
import { AssociatesModule } from './associates/associates.module';
import { BrandsModule } from './brands/brands.module';
import { ShiftTypesModule } from './shift-types/shift-types.module';
import { RolesModule } from './roles/roles.module';
import { ReportsModule } from './reports/reports.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: Number(config.get<string>('DB_PORT')),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_DATABASE'),
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),

    ClientsModule,
    CareersModule,
    DestinationsModule,
    ShiftsModule,
    DriversModule,
    VehiclesModule,
    AssociatesModule,
    BrandsModule,
    ShiftTypesModule,
    RolesModule,
    ReportsModule,
    AuthModule,
  ],
})
export class AppModule {}
