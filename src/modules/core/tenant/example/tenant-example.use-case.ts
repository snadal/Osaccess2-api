import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Tenant } from 'src/modules/core/tenant/entities/tenant.entity';

@Injectable({ scope: Scope.REQUEST })
export class TenantExampleUseCase {
  constructor(@Inject(REQUEST) private readonly request: Request) {}

  async execute(): Promise<any> {
    // Get tenant from request (added by middleware)
    const tenant: Tenant = (this.request as any).tenant;
    const tenantId: string = (this.request as any).tenantId;
    if (!tenant) {
      throw new NotFoundException('Tenant not found on OSAccess database.');
    }

    // Process tenant information
    const tenantInfo = {
      id: tenant.id,
      name: tenant.name,
      subdomain: tenant.subdomain,
      omnilockId: tenant.omnilockId,
      omnilockUsername: tenant.omnilockUsername,
      settings: {
        timeZone: tenant.timeZone,
        preferredLanguage: tenant.preferredLanguage,
      },
    };

    return {
      message: 'Tenant information processed successfully',
      tenantId,
      tenant: tenantInfo,
    };
  }
}
