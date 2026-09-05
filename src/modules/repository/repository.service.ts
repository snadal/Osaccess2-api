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
import { Tenant } from 'src/modules/core/organization/tenant/entities/tenant.entity';
import { findActiveTenant } from 'src/modules/core/organization/tenant/shared/tenant-singleton.util';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { DataSource, DataSourceOptions, Repository } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

import { OSAdminGetTenantBySubdomainUseCase } from '../integrations/osadmin/tenant/use-cases/osadmin-get-tenant-by-subdomain..use-case';
import { OSAdminGetTenantBySubdomainResponseDto } from '../integrations/osadmin/tenant/use-cases/osadmin-get-tenant-by-subdomain.dto';
import {
  resolveXTenantId,
  tenantDataSourceCacheKey,
} from './resolve-x-tenant-id.util';
import { TenantDataSourceRegistry } from './tenant-datasource-registry.service';

const TENANT_POOL_MAX = 3;
const TENANT_POOL_IDLE_TIMEOUT_MS = 30_000;
const TENANT_POOL_CONNECTION_TIMEOUT_MS = 5_000;

@Injectable({ scope: Scope.REQUEST })
export class RepositoryService {
  private readonly logger = new Logger(RepositoryService.name);
  /** OSAdmin `data.id` from the last lookup in this request (cache miss). */
  private osadminTenantIdFromOsadmin: number | null = null;

  constructor(
    private readonly requestContext: RequestContextService,
    private readonly osadminGetTenantBySubdomainUseCase: OSAdminGetTenantBySubdomainUseCase,
    private readonly registry: TenantDataSourceRegistry,
    private readonly migrationService: MigrationService,
  ) {}

  private get tenantId(): string {
    return this.requestContext.tenantId || '';
  }

  async getDataSource(): Promise<DataSource> {
    if (this.requestContext.isSkipTenantValidation && !this.tenantId) {
      throw new ServiceUnavailableException(
        'Data source access is not available for endpoints that skip tenant validation.',
      );
    }

    this.validateTenant();

    const cacheKey = tenantDataSourceCacheKey(this.tenantId);
    const dataSource = await this.registry.acquire(cacheKey, () =>
      this.buildDataSourceOptions(),
    );
    await this.migrationService.ensureSchemaUpToDate(cacheKey, dataSource);
    await this.ensureOsadminTenantId(dataSource);
    return dataSource;
  }

  async getRepository<T>(entity: new () => T): Promise<Repository<T>> {
    const dataSource = await this.getDataSource();
    return dataSource.getRepository(entity);
  }

  private async buildDataSourceOptions(): Promise<DataSourceOptions> {
    let tenant: OSAdminGetTenantBySubdomainResponseDto['data'] | null = null;

    try {
      tenant = await this.fetchOsadminTenant();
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

    if (typeof tenant.id === 'number') {
      this.osadminTenantIdFromOsadmin = tenant.id;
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

  /**
   * Persist OSAdmin tenant id on the local singleton row when missing.
   * Does not change initialize/seed. Best-effort: never fails the request.
   */
  private async ensureOsadminTenantId(dataSource: DataSource): Promise<void> {
    try {
      const tenantRepository = dataSource.getRepository(Tenant);
      const localTenant = await findActiveTenant(tenantRepository);
      if (!localTenant) {
        return;
      }

      if (
        localTenant.osadminTenantId !== null &&
        localTenant.osadminTenantId !== undefined
      ) {
        this.patchRequestTenantOsadminId(localTenant.osadminTenantId);
        return;
      }

      let osadminId = this.osadminTenantIdFromOsadmin;
      if (osadminId === null) {
        const osadminTenant = await this.fetchOsadminTenant();
        osadminId =
          typeof osadminTenant?.id === 'number' ? osadminTenant.id : null;
        if (osadminId !== null) {
          this.osadminTenantIdFromOsadmin = osadminId;
        }
      }

      if (osadminId === null) {
        return;
      }

      await tenantRepository.update(
        { id: localTenant.id },
        { osadminTenantId: osadminId },
      );
      this.patchRequestTenantOsadminId(osadminId);
    } catch (error) {
      this.logger.warn(
        `Failed to persist osadminTenantId for Tenant '${this.tenantId}': ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  private async fetchOsadminTenant(): Promise<
    OSAdminGetTenantBySubdomainResponseDto['data'] | null
  > {
    const lookup = resolveXTenantId(this.tenantId);
    const response = await this.osadminGetTenantBySubdomainUseCase.execute(
      lookup.kind === 'id'
        ? { id: lookup.id }
        : { subdomain: lookup.subdomain },
    );
    return response.data ?? null;
  }

  private patchRequestTenantOsadminId(osadminTenantId: number): void {
    const requestTenant = this.requestContext.tenant;
    if (requestTenant) {
      requestTenant.osadminTenantId = osadminTenantId;
    }
  }

  private validateTenant(): void {
    if (!this.tenantId) {
      throw new BadRequestException(
        `Tenant header 'x-tenant-id' is missing. Cannot determine tenant.`,
      );
    }
  }
}
