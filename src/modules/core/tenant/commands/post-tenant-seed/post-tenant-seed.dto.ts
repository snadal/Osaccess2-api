import { IsString } from 'class-validator';

export class PostTenantSeedDto {
  @IsString()
  rootUserName: string;

  @IsString()
  rootUserEmail: string;

  @IsString()
  adminUserName: string;

  @IsString()
  adminUserEmail: string;
}
