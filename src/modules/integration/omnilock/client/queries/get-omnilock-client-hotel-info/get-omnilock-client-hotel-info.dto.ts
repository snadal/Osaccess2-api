import { IsOptional, IsString } from 'class-validator';

export class GetOmnilockClientHotelInfoDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  clientSecret?: string;
}
