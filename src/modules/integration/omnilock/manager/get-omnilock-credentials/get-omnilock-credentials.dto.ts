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
