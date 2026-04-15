import {
  BadRequestException,
  Injectable,
  Logger,
  Scope,
  ServiceUnavailableException,
} from '@nestjs/common';
import { DB_SQL_LOGGING, DB_SYNCRONIZE } from 'src/config';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { DataSource, DataSourceOptions, Repository } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

import { OSAdminGetTenantBySubdomainUseCase } from '../integrations/osadmin/tenant/use-cases/osadmin-get-tenant-by-subdomain..use-case';
import { OSAdminGetTenantBySubdomainResponseDto } from '../integrations/osadmin/tenant/use-cases/osadmin-get-tenant-by-subdomain.dto';

/** Maximum number of cached DataSources. When exceeded the oldest entry is evicted. */
const DATASOURCE_CACHE_MAX_SIZE = 100;

@Injectable({ scope: Scope.REQUEST })
export class RepositoryService {
  private static readonly logger = new Logger(RepositoryService.name);
  /** Insertion-ordered map so we can evict the oldest entry when full. */
  private static dataSourceMap: Map<string, DataSource> = new Map();

  private readonly tenantId: string;

  constructor(
    private readonly requestContext: RequestContextService,
    private readonly osadminGetTenantBySubdomainUseCase: OSAdminGetTenantBySubdomainUseCase,
  ) {
    // Read tenant ID from headers or query parameters (normalized)
    this.tenantId = this.requestContext.tenantId || '';
  }

  /**
   * Evicts the oldest (first-inserted) DataSource when the cache reaches its max size.
   * Uses Map's insertion-order iteration to find the oldest entry.
   */
  private static evictIfFull(): void {
    if (RepositoryService.dataSourceMap.size < DATASOURCE_CACHE_MAX_SIZE) {
      return;
    }

    const oldestAccessKey = RepositoryService.dataSourceMap.keys().next().value;
    const oldestDs = RepositoryService.dataSourceMap.get(oldestAccessKey);

    RepositoryService.dataSourceMap.delete(oldestAccessKey);

    // Destroy the connection gracefully in the background
    if (oldestDs?.isInitialized) {
      oldestDs.destroy().catch(err => {
        RepositoryService.logger.warn(
          `Failed to destroy evicted DataSource for tenant '${oldestAccessKey}': ${err?.message}`,
        );
      });
    }

    RepositoryService.logger.log(
      `DataSource cache full (max ${DATASOURCE_CACHE_MAX_SIZE}). Evicted oldest tenant: '${oldestAccessKey}'.`,
    );
  }

  /**
   * Returns a tenant-specific DataSource.
   * If the DataSource does not exist, it creates one using accessCredentials
   * fetched from the external service.
   */
  async getDataSource(): Promise<DataSource> {
    // Endpoints decorated with @SkipTenantValidation() skip the interceptor that
    // pre-validates tenant existence, but they may still need DB access (e.g. the
    // root/tenant/initialize bootstrap endpoint). Block only when there is truly no
    // tenant identifier at all — those are anonymous contexts where DB access makes
    // no sense. When a tenantId is present, proceed normally: credentials are fetched
    // from OSAdmin by subdomain and a DataSource is created as usual.
    if (this.requestContext.isSkipTenantValidation && !this.tenantId) {
      throw new ServiceUnavailableException(
        'Data source access is not available for endpoints that skip tenant validation.',
      );
    }

    // Validate tenant before proceeding
    this.validateTenant();

    // Check if a DataSource already exists for the tenant.
    if (RepositoryService.dataSourceMap.has(this.tenantId)) {
      const existingDataSource = RepositoryService.dataSourceMap.get(
        this.tenantId,
      );

      // Ensure the DataSource is initialized.
      if (!existingDataSource.isInitialized) {
        await existingDataSource.initialize();
      }
      return existingDataSource;
    }

    // Fetch accessCredentials and create a new DataSource.
    let tenant: OSAdminGetTenantBySubdomainResponseDto['data'] | null = null;

    try {
      const response = await this.osadminGetTenantBySubdomainUseCase.execute({
        subdomain: this.tenantId,
      });
      tenant = response.data;
    } catch (error) {
      RepositoryService.logger.error(
        `Failed to fetch tenant for Tenant '${this.tenantId}'`,
        error.statusCode,
      );
    }

    if (!tenant) {
      throw new ServiceUnavailableException(
        `Failed to fetch tenant for Tenant '${this.tenantId}'`,
      );
    }

    RepositoryService.logger.log(
      `Successfully fetched tenant for Tenant '${this.tenantId}'`,
    );

    const dataSourceOptions: DataSourceOptions = {
      type: 'postgres',
      host: tenant.databaseHost,
      port: Number(tenant.databasePort),
      username: tenant.databaseUsername,
      password: tenant.databasePassword,
      database: tenant.databaseName,
      entities: [__dirname + '/../../**/*.entity.js'],
      synchronize: DB_SYNCRONIZE === 'true',
      logging: DB_SQL_LOGGING === 'true',
      ssl: tenant.databaseSsl === true ? { rejectUnauthorized: false } : false,
      namingStrategy: new SnakeNamingStrategy(),
    };

    RepositoryService.logger.log(
      `Creating new DataSource for tenant: ${this.tenantId}`,
    );
    const newDataSource = new DataSource(dataSourceOptions);
    await newDataSource.initialize();

    // Evict oldest entry when cache is full
    RepositoryService.evictIfFull();

    RepositoryService.dataSourceMap.set(this.tenantId, newDataSource);

    return newDataSource;
  }

  /**
   * Returns a repository for the specified entity using the tenant-specific DataSource.
   */
  async getRepository<T>(entity: new () => T): Promise<Repository<T>> {
    const dataSource: DataSource = await this.getDataSource();
    return dataSource.getRepository(entity);
  }

  private validateTenant(): void {
    if (!this.tenantId) {
      throw new BadRequestException(
        `Tenant header 'x-tenant-id' is missing. Cannot determine tenant.`,
      );
    }
  }
}
