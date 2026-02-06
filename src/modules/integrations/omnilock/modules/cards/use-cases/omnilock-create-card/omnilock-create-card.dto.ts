import { IsOptional, IsString } from 'class-validator';

export class OmnilockCreateCardDto {
  @IsOptional()
  @IsString()
  clientId: string;

  @IsOptional()
  @IsString()
  token: string;

  @IsOptional()
  @IsString()
  lockId: string;

  @IsOptional()
  @IsString()
  cardNumber: string;

  @IsOptional()
  @IsString()
  cardName: string;

  @IsOptional()
  @IsString()
  startDate: string;

  @IsOptional()
  @IsString()
  endDate: string;

  @IsOptional()
  @IsString()
  type: string;
}

export interface OmnilockCreateCardResponseDto {
  cardId: number;
}

// Example response
/*
{
    "cardId": 1802609
}
*/
