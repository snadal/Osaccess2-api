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

export class GetOmnilockClientHotelInfoResDto {
  hotelInfo: string;
  error?: {
    statusCode: number;
    name: string;
    message: string;
    code: string;
  };
}
