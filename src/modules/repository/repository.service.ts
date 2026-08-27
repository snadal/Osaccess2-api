import {
  BadRequestException,
  Injectable,
  Logger,
  Scope,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  DB_MIGRATIONS_TABLE_NAME,
  DB_SQL_LOGGING,
  DB_SYNCRONIZE,
} from 'src/config';
import { MigrationService } from 'src/database/use-cases/migration/migration.service';
import { migrations } from 'src/migrations/migrations';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { DataSource, DataSourceOptions, Repository } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

import { OSAdminGetTenantBySubdomainUseCase } from '../integrations/osadmin/tenant/use-cases/osadmin-get-tenant-by-subdomain..use-case';
import { OSAdminGetTenantBySubdomainResponseDto } from '../integrations/osadmin/tenant/use-cases/osadmin-get-tenant-by-subdomain.dto';
import { TenantDataSourceRegistry } from './tenant-datasource-registry.service';

const TENANT_POOL_MAX = 3;
const TENANT_POOL_IDLE_TIMEOUT_MS = 30_000;
const TENANT_POOL_CONNECTION_TIMEOUT_MS = 5_000;

@Injectable({ scope: Scope.REQUEST })
export class RepositoryService {
  private readonly logger = new Logger(RepositoryService.name);
  private readonly tenantId: string;

  constructor(
    private readonly requestContext: RequestContextService,
    private readonly osadminGetTenantBySubdomainUseCase: OSAdminGetTenantBySubdomainUseCase,
    private readonly registry: TenantDataSourceRegistry,
    private readonly migrationService: MigrationService,
  ) {
    this.tenantId = this.requestContext.tenantId || '';
  }

  async getDataSource(): Promise<DataSource> {
    if (this.requestContext.isSkipTenantValidation && !this.tenantId) {
      throw new ServiceUnavailableException(
        'Data source access is not available for endpoints that skip tenant validation.',
      );
    }

    this.validateTenant();

    const dataSource = await this.registry.acquire(this.tenantId, () =>
      this.buildDataSourceOptions(),
    );
    await this.migrationService.ensureSchemaUpToDate(this.tenantId, dataSource);
    return dataSource;
  }

  async getRepository<T>(entity: new () => T): Promise<Repository<T>> {
    const dataSource = await this.getDataSource();
    return dataSource.getRepository(entity);
  }

  private async buildDataSourceOptions(): Promise<DataSourceOptions> {
    let tenant: OSAdminGetTenantBySubdomainResponseDto['data'] | null = null;

    try {
      const response = await this.osadminGetTenantBySubdomainUseCase.execute({
        subdomain: this.tenantId,
      });
      tenant = response.data;
    } catch (error) {
      this.logger.error(
        `Failed to fetch tenant for Tenant '${this.tenantId}'`,
        error.statusCode,
      );
    }

    if (!tenant) {
      throw new ServiceUnavailableException(
        `Failed to fetch tenant for Tenant '${this.tenantId}'`,
      );
    }

    this.logger.log(
      `Successfully fetched tenant for Tenant '${this.tenantId}'`,
    );

    return {
      type: 'postgres',
      host: tenant.databaseHost,
      port: Number(tenant.databasePort),
      username: tenant.databaseUsername,
      password: tenant.databasePassword,
      database: tenant.databaseName,
      entities: [__dirname + '/../../**/*.entity.js'],
      migrations,
      migrationsTableName: DB_MIGRATIONS_TABLE_NAME,
      synchronize: DB_SYNCRONIZE === 'true',
      logging: DB_SQL_LOGGING === 'true',
      ssl: tenant.databaseSsl === true ? { rejectUnauthorized: false } : false,
      namingStrategy: new SnakeNamingStrategy(),
      // Load relations in separate queries (aligns with RepositoryUtils list playbook).
      relationLoadStrategy: 'query',
      extra: {
        max: TENANT_POOL_MAX,
        idleTimeoutMillis: TENANT_POOL_IDLE_TIMEOUT_MS,
        connectionTimeoutMillis: TENANT_POOL_CONNECTION_TIMEOUT_MS,
      },
    };
  }

  private validateTenant(): void {
    if (!this.tenantId) {
      throw new BadRequestException(
        `Tenant header 'x-tenant-id' is missing. Cannot determine tenant.`,
      );
    }
  }
}
