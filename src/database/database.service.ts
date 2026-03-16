import { Injectable, OnModuleInit } from '@nestjs/common';
import { AppDataSource } from './data-soruce.core';
import { UserSeederService } from './seeders/users-seeder.service';

@Injectable()
export class DatabaseService implements OnModuleInit {
  constructor(private readonly userSeederService: UserSeederService) {}

  async onModuleInit() {
    try {
      await AppDataSource.initialize();
      console.log('Conexión a PostgreSQL establecida correctamente.');

      if (
        process.env.NODE_ENV === 'production' ||
        process.env.RUN_SEEDERS === 'true'
      ) {
        await this.seed();
      } else {
        console.log(
          'Seeders omitidos. No está en producción o RUN_SEEDERS no está en true.',
        );
      }
    } catch (error) {
      console.error(
        'Error al conectar a PostgreSQL o al ejecutar los seeders:',
        error.message,
      );
    }
  }

  private async seed() {
    try {
      console.log('Iniciando proceso de seeders...');
      await this.userSeederService.seed();
      console.log('Seeders ejecutados correctamente.');
    } catch (error) {
      console.error('Error al ejecutar los seeders:', error.message);
    }
  }
}
