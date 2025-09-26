import { Type } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';

export class GetOmnilockCredentialsDto {
  @IsOptional()
  @Type(() => Number)
  omnilockId?: number;

  @IsOptional()
  @IsBoolean()
  doLogin?: boolean;
}

export class GetOmnilockCredentialsResDto {
  clientId: string;
  clientSecret: string;
  username: string;
  password: string;
  access_token?: string;
}
