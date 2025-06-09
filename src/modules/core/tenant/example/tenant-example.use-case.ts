import { Injectable, Scope } from '@nestjs/common';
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

      // Process tenant information
      const tenantInfo = {
        id: tenant.id,
        name: tenant.name,
        subdomain: tenant.subdomain,
        companyName: tenant.companyName,
        contactInfo: {
          name: tenant.contactName,
          email: tenant.contactEmail,
          phone: tenant.contactPhone,
        },
        location: {
          country: tenant.country,
          city: tenant.city,
          address: tenant.address,
          zipCode: tenant.zipCode,
        },
        settings: {
          timeZone: tenant.timeZone,
          preferredLanguage: tenant.preferredLanguage,
          defaultReservationDays: tenant.defaultReservationDays,
          defaultReservationCheckInTime: tenant.defaultReservationCheckInTime,
          defaultReservationCheckOutTime: tenant.defaultReservationCheckOutTime,
        },
        extensions: {
          hasStaffExtension: tenant.hasStaffExtension,
          hasHotelExtension: tenant.hasHotelExtension,
          hasOfficeExtension: tenant.hasOfficeExtension,
          hasMifareClassicCardExtension: tenant.hasMifareClassicCardExtension,
          hasMifareDesfireCardExtension: tenant.hasMifareDesfireCardExtension,
          hasEkeyExtension: tenant.hasEkeyExtension,
          hasPasscodeExtension: tenant.hasPasscodeExtension,
        },
        mobileApps: {
          iosUrl: tenant.movileAppIOSURL,
          androidUrl: tenant.movileAppAndroidURL,
        },
        passcodeSettings: {
          staffDigits: tenant.staffDigitsForPasscode,
          guestDigits: tenant.guestDigitsForPasscode,
          showPasscodesAfterGenerate: tenant.showPasscodesAfterGenerate,
        },
        cardSettings: {
          digitsForRoomCode: tenant.digitsForRoomCode,
          showFullCardUid: tenant.showFullCardUid,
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
          hasContactInfo: !!(
            tenantInfo.contactInfo.name || tenantInfo.contactInfo.email
          ),
          hasLocationInfo: !!(
            tenantInfo.location.country || tenantInfo.location.city
          ),
          hasMobileApps: !!(
            tenantInfo.mobileApps.iosUrl || tenantInfo.mobileApps.androidUrl
          ),
        },
      };
    } catch (error) {
      throw error;
    }
  }
}
