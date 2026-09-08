"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const typeorm_1 = require("typeorm");
const typeorm_naming_strategies_1 = require("typeorm-naming-strategies");
async function main() {
    const dataSource = new typeorm_1.DataSource({
        type: 'postgres',
        host: process.env.DB_HOST ?? '127.0.0.1',
        port: Number.parseInt(process.env.DB_PORT ?? '5432', 10),
        username: process.env.DB_USERNAME ?? 'postgres',
        password: process.env.DB_PASSWORD ?? 'postgres',
        database: process.env.DB_NAME ?? 'postgres',
        entities: [path.join(__dirname, '../src/**/*.entity.ts')],
        namingStrategy: new typeorm_naming_strategies_1.SnakeNamingStrategy(),
        synchronize: false,
    });
    await dataSource.initialize();
    const { upQueries, downQueries } = await dataSource.driver.createSchemaBuilder().log();
    if (upQueries.length === 0) {
        console.error('No schema changes detected. Use an empty database or drop existing tenant tables first.');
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
    const migrationsRegistryPath = path.join(__dirname, '../src/migrations/migrations.ts');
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
function escapeQuery(sql) {
    return sql.replace(/\\/g, '\\\\').replace(/`/g, '\\`');
}
main().catch(error => {
    console.error(error);
    process.exit(1);
});
//# sourceMappingURL=generate-init-migration.js.map