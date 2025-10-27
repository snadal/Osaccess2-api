import { IsOptional, IsString } from 'class-validator';

export class GetOmnilockClientHotelInfoDto {
  @IsOptional()
  @IsString()
  omnilockServiceUrl?: string;

  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  clientSecret?: string;
}
