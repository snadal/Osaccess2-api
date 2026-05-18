import 'dotenv/config';

import { migrations } from 'src/migrations/migrations';
import { DataSource } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

const port = Number.parseInt(process.env.DB_PORT ?? '5432', 10);
const sslEnabled = process.env.DB_SSL === 'true';
const sqlLogging = process.env.DB_SQL_LOGGING === 'true';
const isTsRuntime = __filename.endsWith('.ts');

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number.isNaN(port) ? 5432 : port,
  username: process.env.DB_USERNAME ?? 'default',
  password: process.env.DB_PASSWORD ?? 'password',
  database: process.env.DB_NAME ?? 'mydatabase',
  entities: isTsRuntime ? ['src/**/*.entity.ts'] : ['dist/**/*.entity.js'],
  migrations,
  migrationsTableName:
    process.env.DB_MIGRATIONS_TABLE_NAME ?? 'typeorm_migrations',
  namingStrategy: new SnakeNamingStrategy(),
  synchronize: false,
  ssl: sslEnabled ? { rejectUnauthorized: false } : false,
  logging: sqlLogging,
});
