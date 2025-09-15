import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Inject } from '@nestjs/common';
import { Request } from 'express';
import { Tenant } from '../entities/tenant.entity';

@Injectable({ scope: Scope.REQUEST })
export class TenantExampleUseCase {
  constructor(@Inject(REQUEST) private readonly request: Request) {}

  async execute(): Promise<any> {
    try {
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
        extensions: {
          hasStaffExtension: tenant.hasStaffManagementExtension,
          hasHotelExtension: tenant.hasHotelManagementExtension,
          hasOfficeExtension: tenant.hasOfficeManagementExtension,
          hasMifareClassicCardExtension:
            tenant.hasMifareClassicCardMethodExtension,
          hasMifareDesfireCardExtension:
            tenant.hasMifareDesfireCardMethodExtension,
          hasEkeyExtension: tenant.hasEkeyMethodExtension,
          hasPasscodeExtension: tenant.hasPasscodeMethodExtension,
          hasWalletExtension: tenant.hasWalletMethodExtension,
          hasEmailNotificationExtension: tenant.hasEmailNotificationExtension,
          hasWhatsappNotificationExtension:
            tenant.hasWhatsappNotificationExtension,
          hasSMSNotificationExtension: tenant.hasSMSNotificationExtension,
          hasCustomEmailTemplatesExtension:
            tenant.hasCustomEmailTemplatesPluginExtension,
          hasCardOSAccessV2Extension: tenant.hasCardOSAccessV2PluginExtension,
          hasNetEncoderExtension: tenant.hasNetEncoderPluginExtension,
          hasMewsIntegrationExtension: tenant.hasMewsPmsIntegrationExtension,
          hasCloudBedsIntegrationExtension:
            tenant.hasCloudBedsPmsIntegrationExtension,
        },
      };

      return {
        message: 'Tenant information processed successfully',
        tenantId,
        tenant: tenantInfo,
        summary: {
          totalExtensions: Object.values(tenantInfo.extensions).filter(
            ext => ext,
          ).length,
        },
      };
    } catch (error) {
      throw error;
    }
  }
}
