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
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { DataSource, DataSourceOptions } from 'typeorm';
import {
  B_DATA_SOURCE_LOGGING,
  B_DATA_SOURCE_SSL,
  B_DATA_SOURCE_SYNCRONIZE,
  OSADMIN_SERVICE_URL,
  TENANT_HEADER,
} from 'src/config';
import { GetTenantDBCredentialsResDto } from './get-tenant-db-credentials.dto';

@Injectable({ scope: Scope.REQUEST })
export class TenantService {
  private static readonly logger = new Logger(TenantService.name);
  private static dataSourceMap: Map<string, DataSource> = new Map();
  private tenantId: string;

  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly httpService: HttpService,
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
      if (TenantService.dataSourceMap.has(this.tenantId)) {
        /* TenantService.logger.log(
          `Reusing existing DataSource for tenant: ${this.tenantId}`,
        ); */
        const existingDataSource = TenantService.dataSourceMap.get(
          this.tenantId,
        );

        // Ensure the DataSource is initialized.
        if (!existingDataSource.isInitialized) {
          await existingDataSource.initialize();
        }
        return existingDataSource;
      }

      // Fetch credentials and create a new DataSource.
      const credentials = await this.getTenantCredentials(this.tenantId);

      const dataSourceOptions: DataSourceOptions = {
        type: 'postgres',
        host: credentials.host,
        port: credentials.port,
        username: credentials.username,
        password: credentials.password,
        database: credentials.database,
        entities: [__dirname + '/../../../../**/*.entity{.ts,.js}'],
        synchronize: B_DATA_SOURCE_SYNCRONIZE === 'true', // Set to false in production.
        logging: B_DATA_SOURCE_LOGGING === 'true',
        ssl:
          B_DATA_SOURCE_SSL === 'true' ? { rejectUnauthorized: false } : false,
      };

      TenantService.logger.log(
        `Creating new DataSource for tenant: ${this.tenantId}`,
      );
      const newDataSource = new DataSource(dataSourceOptions);
      await newDataSource.initialize();
      TenantService.dataSourceMap.set(this.tenantId, newDataSource);

      return newDataSource;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Retrieves tenant credentials from the external service.
   */
  private async getTenantCredentials(
    tenantName: string,
  ): Promise<GetTenantDBCredentialsResDto> {
    const apiUrl = `${OSADMIN_SERVICE_URL}/tenants/${tenantName}/database-credentials`;

    try {
      //TenantService.logger.log(`Fetching credentials from: ${apiUrl}`);

      let credentials: GetTenantDBCredentialsResDto = null;

      try {
        // Fetch credentials from the external service.
        const { data } = await firstValueFrom(
          this.httpService.get<GetTenantDBCredentialsResDto>(apiUrl),
        );
        credentials = data;
      } catch (error) {
        throw new ServiceUnavailableException(
          `Failed to fetch credentials for Tenant '${tenantName}'`,
        );
      }

      TenantService.logger.log(
        `Successfully fetched credentials for Tenant: ${tenantName}`,
      );

      return credentials;
    } catch (error) {
      throw error;
    }
  }
}
