import { IsOptional, IsString } from 'class-validator';

export class OmnilockGetClientHotelInfoDto {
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

export interface OmnilockGetClientHotelInfoResponseData {
  hotelInfo: string;
  errcode?: number;
  errmsg?: string;
  description?: string;
  error?: {
    statusCode?: number;
    message?: string;
    name?: string;
    code?: string;
  };
}
