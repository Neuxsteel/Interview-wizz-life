import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppDataSource } from './data-soruce.core';
import { DatabaseService } from './database.service';
import { UserSeederService } from './seeders/users-seeder.service';

@Module({
  imports: [TypeOrmModule.forRoot(AppDataSource.options)],
  providers: [DatabaseService, UserSeederService],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
