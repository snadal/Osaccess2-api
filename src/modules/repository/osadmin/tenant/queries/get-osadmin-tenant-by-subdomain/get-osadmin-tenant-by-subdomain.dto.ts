import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { Transform } from 'class-transformer';

export class GetOSAdminTenantBySubdomainDto {
  @IsOptional()
  @IsString()
  subdomain: string;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeSensitiveData?: boolean; // For internal access to sensitive tenant data. MANDATORY.
}
