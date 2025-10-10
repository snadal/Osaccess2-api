import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetOSAdminTenantBySubdomainDto {
  @IsOptional()
  @IsString()
  subdomain: string;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeSensitiveData?: boolean; // For internal access to sensitive tenant data. MANDATORY.
}

export class GetOSAdminTenantBySubdomainResponseDto {
  data?: {
    id: number;
    createdAt?: Date | null;
    updatedAt?: Date | null;
    isActive?: boolean | null;
    hasApproved?: boolean | null;
    isOperational?: boolean | null;
    name?: string | null;
    subdomain?: string | null;
    timeZone?: string | null;
    databaseHost?: string | null;
    databasePort?: string | null;
    databaseUsername?: string | null;
    databasePassword?: string | null;
    databaseName?: string | null;
    databaseSsl?: boolean | null;
    rootUserName?: string | null;
    rootUserEmail?: string | null;
    rootUserPassword?: string | null;
    adminUserName?: string | null;
    adminUserEmail?: string | null;
    adminUserPassword?: string | null;
    omnilockId?: string | null;
    omnilockUsername?: string | null;
    omnilockPassword?: string | null;
    companyName?: string | null;
    contactEmail?: string | null;
    contactPhone?: string | null;
    country?: string | null;
    city?: string | null;
    address?: string | null;
    zipCode?: string | null;
    preferredLanguage?: string | null;
    estimatedRoomCount?: number | null;
    estimatedCommonAreaCount?: number | null;
    estimatedGatewaysCount?: number | null;
    startDate?: Date | null;
    comments?: string | null;
    clusterId?: number | null;
    requestedById?: number | null;
    approvedById?: number | null;
  };
  requestId: string;
}

// Example response.
/*
{
    "data": {
        "id": 3,
        "createdAt": "2025-10-09T09:45:19.431Z",
        "updatedAt": "2025-10-09T11:08:26.052Z",
        "isActive": true,
        "hasApproved": true,
        "isOperational": false,
        "name": "Test",
        "subdomain": "retama14",
        "timeZone": null,
        "databaseHost": "localhost",
        "databasePort": "5432",
        "databaseUsername": "retama14",
        "databasePassword": "123456",
        "databaseName": "oa2retama14",
        "databaseSsl": false,
        "rootUserName": "Omnitec Root",
        "rootUserEmail": "root@omnitecsystems.com",
        "rootUserPassword": null,
        "adminUserName": "Daniel",
        "adminUserEmail": "daniel@gamil.com",
        "adminUserPassword": null,
        "omnilockId": null,
        "omnilockUsername": null,
        "omnilockPassword": null,
        "companyName": null,
        "contactEmail": "daniel@da.com",
        "contactPhone": "+346",
        "country": "Spain",
        "city": "Madrid",
        "address": "a",
        "zipCode": "3",
        "preferredLanguage": "EN",
        "estimatedRoomCount": 22,
        "estimatedCommonAreaCount": 3,
        "estimatedGatewaysCount": 4,
        "startDate": "2025-10-16T22:00:00.000Z",
        "comments": null,
        "clusterId": null,
        "requestedById": 1,
        "approvedById": 1
    },
    "requestId": "e226a4be-9a97-4131-ac99-94fde21a06f1"
}
*/
