import { Type } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class GetOmnilockCredentialsDto {
  @IsOptional()
  @IsString()
  omnilockServiceUrl?: string;

  @IsOptional()
  @Type(() => Number)
  omnilockId?: number;

  @IsOptional()
  @IsBoolean()
  doLogin?: boolean;
}
