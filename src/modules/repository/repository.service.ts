import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  Scope,
  ServiceUnavailableException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { DB_SQL_LOGGING, DB_SYNCRONIZE } from 'src/config';
// import { GetOSAdminTenantBySubdomainResponseDto } from 'src/modules/repository/osadmin/tenant/use-cases/get-osadmin-tenant-by-subdomain/get-osadmin-tenant-by-subdomain.dto';
// import { GetOSAdminTenantBySubdomainUseCase } from 'src/modules/repository/osadmin/tenant/use-cases/get-osadmin-tenant-by-subdomain/get-osadmin-tenant-by-subdomain.use-case';
import { RequestUtils } from 'src/shared/common/utils';
import { DataSource, DataSourceOptions, Repository } from 'typeorm';

import { OSAdminGetTenantBySubdomainUseCase } from '../integrations/osadmin/tenant/use-cases/osadmin-get-tenant-by-subdomain..use-case';
import { OSAdminGetTenantBySubdomainResponseDto } from '../integrations/osadmin/tenant/use-cases/osadmin-get-tenant-by-subdomain.dto';

@Injectable({ scope: Scope.REQUEST })
export class RepositoryService {
  private static readonly logger = new Logger(RepositoryService.name);
  private static dataSourceMap: Map<string, DataSource> = new Map();
  private tenantId: string;
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly osadminGetTenantBySubdomainUseCase: OSAdminGetTenantBySubdomainUseCase,
  ) {
    // Read tenant ID from headers or query parameters (normalized)
    this.tenantId = RequestUtils.getTenantId(this.request) || '';

    // Skip tenant validation for health check endpoint
    if (this.request.path === '/api/v1/extensions/health') {
      this.tenantId = 'health-check';
      return;
    }
  }

  /**
   * Returns a tenant-specific DataSource.
   * If the DataSource does not exist, it creates one using credentials
   * fetched from the external service.
   */
  async getDataSource(): Promise<DataSource> {
    // Skip tenant validation and data source creation for health check endpoint
    if (this.request.path === '/api/v1/extensions/health') {
      throw new ServiceUnavailableException(
        'Data source access is not available for health check endpoint',
      );
    }

    // Validate tenant before proceeding
    this.validateTenant();

    // Check if a DataSource already exists for the tenant.
    if (RepositoryService.dataSourceMap.has(this.tenantId)) {
      /* RepositoryService.logger.log(
        `Reusing existing DataSource for tenant: ${this.tenantId}`,
      ); */

      const existingDataSource = RepositoryService.dataSourceMap.get(
        this.tenantId,
      );

      // Ensure the DataSource is initialized.
      if (!existingDataSource.isInitialized) {
        await existingDataSource.initialize();
      }
      return existingDataSource;
    }

    // Fetch credentials and create a new DataSource.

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
      entities: [__dirname + '/../../**/*.entity.js'], // Removed .ts extension.
      synchronize: DB_SYNCRONIZE === 'true',
      logging: DB_SQL_LOGGING === 'true',
      ssl: tenant.databaseSsl === true ? { rejectUnauthorized: false } : false,
    };

    RepositoryService.logger.log(
      `Creating new DataSource for tenant: ${this.tenantId}`,
    );
    const newDataSource = new DataSource(dataSourceOptions);
    await newDataSource.initialize();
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
