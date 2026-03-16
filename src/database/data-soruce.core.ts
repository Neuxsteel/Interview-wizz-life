import { DataSource } from 'typeorm';
import { join } from 'path';
import 'dotenv/config';

const isProd = process.env.NODE_ENV === 'production';

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL || undefined,
  host: process.env.DATABASE_URL
    ? undefined
    : process.env.DB_HOST || 'localhost',
  port: process.env.DATABASE_URL
    ? undefined
    : parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DATABASE_URL
    ? undefined
    : process.env.DB_USERNAME || 'postgres',
  password: process.env.DATABASE_URL
    ? undefined
    : process.env.DB_PASSWORD || 'postgres',
  database: process.env.DATABASE_URL
    ? undefined
    : process.env.DB_NAME || 'task_manager',
  entities: [join(__dirname, '/../**/*.entity{.js,.ts}')],
  migrations: [join(__dirname, './migrations/*{.js,.ts}')],
  synchronize: true,
  ...(isProd && { ssl: { rejectUnauthorized: false } }),
});
