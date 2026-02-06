import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class OmnilockGetCredentialsDto {
  @IsOptional()
  @IsString()
  omnilockServiceUrl?: string;

  @IsOptional()
  @Type(() => Number)
  omnilockId?: number;

  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  doLogin?: boolean;
}

export interface OmnilockGetCredentialsResponseDto {
  omnilockServiceUrl?: string;
  omnilockId?: number;
  omnilockClientId?: string;
  omnilockClientSecret?: string;
  omnilockMasterUsername?: string;
  omnilockMasterPassword?: string;
  omnilockMasterAccessToken?: string;
}
