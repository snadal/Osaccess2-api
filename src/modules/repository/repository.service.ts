import {
  Injectable,
  Inject,
  Scope,
  Logger,
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { DataSource, DataSourceOptions, Repository } from 'typeorm';
import {
  B_DATA_SOURCE_LOGGING,
  B_DATA_SOURCE_SSL,
  B_DATA_SOURCE_SYNCRONIZE,
  TENANT_HEADER,
} from 'src/config';
import { GetOSAdminTenantBySubdomainUseCase } from 'src/modules/repository/osadmin/tenant/queries/get-osadmin-tenant-by-subdomain/get-osadmin-tenant-by-subdomain.use-case';

@Injectable({ scope: Scope.REQUEST })
export class RepositoryService {
  private static readonly logger = new Logger(RepositoryService.name);
  private static dataSourceMap: Map<string, DataSource> = new Map();
  private tenantId: string;

  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOSAdminTenantBySubdomainUseCase: GetOSAdminTenantBySubdomainUseCase,
  ) {
    try {
      // Read TENANT_HEADER directly from headers.
      this.tenantId = this.request.headers[TENANT_HEADER] as string;

      if (!this.tenantId) {
        throw new BadRequestException(
          `Tenant header '${TENANT_HEADER}' is missing. Cannot determine tenant.`,
        );
      }
    } catch (error) {
      throw error;
    }
  }

  /**
   * Returns a tenant-specific DataSource.
   * If the DataSource does not exist, it creates one using credentials
   * fetched from the external service.
   */
  public async getDataSource(): Promise<DataSource> {
    try {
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

      let tenant: {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        name: string;
        subdomain: string;
        databaseHost: string;
        databasePort: string;
        databaseUsername: string;
        databasePassword: string;
        databaseName: string;
      } | null = null;

      try {
        const response = await this.getOSAdminTenantBySubdomainUseCase.execute({
          subdomain: this.tenantId,
          includeSensitiveData: true, // For internal access to sensitive tenant data. MANDATORY.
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
        synchronize: B_DATA_SOURCE_SYNCRONIZE === 'true',
        logging: B_DATA_SOURCE_LOGGING === 'true',
        ssl:
          B_DATA_SOURCE_SSL === 'true' ? { rejectUnauthorized: false } : false,
      };

      RepositoryService.logger.log(
        `Creating new DataSource for tenant: ${this.tenantId}`,
      );
      const newDataSource = new DataSource(dataSourceOptions);
      await newDataSource.initialize();
      RepositoryService.dataSourceMap.set(this.tenantId, newDataSource);

      return newDataSource;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Returns a repository for the specified entity using the tenant-specific DataSource.
   */
  async getRepository<T>(entity: new () => T): Promise<Repository<T>> {
    try {
      const dataSource: DataSource = await this.getDataSource();
      return dataSource.getRepository(entity);
    } catch (error) {
      throw error;
    }
  }
}
