import { IsOptional, IsString } from 'class-validator';

export class GetOSAdminTenantBySubdomainDto {
  @IsOptional()
  @IsString()
  subdomain: string;
}
