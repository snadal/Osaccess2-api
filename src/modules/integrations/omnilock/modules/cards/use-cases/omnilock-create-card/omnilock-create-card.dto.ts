import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class OmnilockCreateCardDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @Type(() => Number)
  @IsNumber()
  lockId: number;

  @Type(() => Number)
  @IsNumber()
  cardNumber: number;

  @IsOptional()
  @IsString()
  cardName?: string;

  @IsString()
  startDate: string;

  @IsString()
  endDate: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  type?: number;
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
