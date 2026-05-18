/**
 * Generates src/migrations/<timestamp>-init_tenant_schema.ts from current entities.
 *
 * Usage (point at an empty tenant database):
 *   DB_HOST=... DB_PORT=5432 DB_USERNAME=... DB_PASSWORD=... DB_NAME=... \
 *     npx ts-node -r tsconfig-paths/register scripts/generate-init-migration.ts
 */
import 'dotenv/config';
import * as fs from 'fs';
import * as path from 'path';
import { DataSource } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

async function main(): Promise<void> {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number.parseInt(process.env.DB_PORT ?? '5432', 10),
    username: process.env.DB_USERNAME ?? 'postgres',
    password: process.env.DB_PASSWORD ?? 'postgres',
    database: process.env.DB_NAME ?? 'postgres',
    entities: [path.join(__dirname, '../src/**/*.entity.ts')],
    namingStrategy: new SnakeNamingStrategy(),
    synchronize: false,
  });

  await dataSource.initialize();

  const { upQueries, downQueries } = await dataSource.driver.createSchemaBuilder().log();

  if (upQueries.length === 0) {
    console.error(
      'No schema changes detected. Use an empty database or drop existing tenant tables first.',
    );
    await dataSource.destroy();
    process.exit(1);
  }

  const timestamp = Date.now();
  const className = `InitTenantSchema${timestamp}`;
  const fileName = `${timestamp}-init_tenant_schema.ts`;
  const targetPath = path.join(__dirname, '../src/migrations', fileName);

  const upBody = upQueries
    .map(query => `    await queryRunner.query(\`${escapeQuery(query.query)}\`);`)
    .join('\n');

  const downBody = downQueries
    .map(query => `    await queryRunner.query(\`${escapeQuery(query.query)}\`);`)
    .join('\n');

  const fileContents = `import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class ${className} implements MigrationInterface {
  name = '${className}';

  async up(queryRunner: QueryRunner): Promise<void> {
${upBody}
  }

  async down(queryRunner: QueryRunner): Promise<void> {
${downBody}
  }
}
`;

  fs.writeFileSync(targetPath, fileContents, 'utf8');

  const migrationsRegistryPath = path.join(
    __dirname,
    '../src/migrations/migrations.ts',
  );
  const registry = `import type { DataSourceOptions } from 'typeorm';

import { ${className} } from './${timestamp}-init_tenant_schema';

/**
 * Migrations registered explicitly so they always load in \`nest start\` /
 * \`dist/...\` builds (glob patterns on \`__dirname\` are unreliable).
 */
export const migrations: NonNullable<DataSourceOptions['migrations']> = [
  ${className},
];
`;

  fs.writeFileSync(migrationsRegistryPath, registry, 'utf8');

  console.log(`Wrote ${targetPath}`);
  console.log(`Updated ${migrationsRegistryPath}`);
  console.log(`Up queries: ${upQueries.length}, down queries: ${downQueries.length}`);

  await dataSource.destroy();
}

function escapeQuery(sql: string): string {
  return sql.replace(/\\/g, '\\\\').replace(/`/g, '\\`');
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
