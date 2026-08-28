import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

/**
 * Body is optional: tenant DB is resolved from `x-tenant-id`.
 * `subdomain` is accepted for logging / future OSAdmin callers.
 */
export class RemigrateTenantDto {
  @ApiPropertyOptional({
    type: String,
    description: 'Tenant subdomain (optional; prefer x-tenant-id header).',
    example: 'hotel-example',
  })
  @IsOptional()
  @IsString()
  subdomain?: string;
}
