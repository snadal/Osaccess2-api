import { Injectable, Scope } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { TenantService } from './tenant.service';

@Injectable({ scope: Scope.REQUEST })
export class TenantRepositoryService {
  constructor(private readonly tenantService: TenantService) {}

  async getRepository<T>(entity: new () => T): Promise<Repository<T>> {
    try {
      const dataSource: DataSource = await this.tenantService.getDataSource();
      return dataSource.getRepository(entity);
    } catch (error) {
      throw error;
    }
  }
}
