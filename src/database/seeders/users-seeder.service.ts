// src/database/seeders/user-seeder.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from 'src/entities/user.entity';
import { AppDataSource } from '../data-soruce.core';

@Injectable()
export class UserSeederService {
  private userRepository: Repository<User>;
  constructor() {
    this.userRepository = AppDataSource.getRepository(User);
  }
  async seed() {
    const users = [
      {
        name: 'Admin',
        email: 'admin@taskmanager.cl',
        password: 'admin123',
      },
      {
        name: 'John Medel',
        email: 'john.medel@taskmanager.cl',
        password: 'admin123',
      },
    ];

    let seededCount = 0;

    for (const userData of users) {
      const exists = await this.userRepository.findOne({
        where: { email: userData.email },
      });

      if (exists) {
        console.log(`User "${userData.email}" already exists, skipping.`);
        continue;
      }

      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const user = this.userRepository.create({
        ...userData,
        password: hashedPassword,
      });

      await this.userRepository.save(user);
      seededCount++;
      console.log(`User "${userData.email}" created.`);
    }

    console.log(`Seeding complete: ${seededCount} new user(s).`);
  }
}
