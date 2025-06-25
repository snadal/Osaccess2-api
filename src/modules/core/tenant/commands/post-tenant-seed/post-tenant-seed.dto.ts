import { IsString } from 'class-validator';

export class PostTenantSeedDto {
  @IsString()
  masterUserName: string;

  @IsString()
  masterUserEmail: string;

  @IsString()
  masterUserPassword: string;

  @IsString()
  adminUserName: string;

  @IsString()
  adminUserEmail: string;

  @IsString()
  adminUserPassword: string;
}
