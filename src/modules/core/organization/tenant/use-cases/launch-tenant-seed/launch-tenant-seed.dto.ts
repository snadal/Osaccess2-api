import { IsString } from 'class-validator';

export class LaunchTenantSeedDto {
  @IsString()
  rootUserName: string;

  @IsString()
  rootUserEmail: string;

  @IsString()
  adminUserName: string;

  @IsString()
  adminUserEmail: string;
}
