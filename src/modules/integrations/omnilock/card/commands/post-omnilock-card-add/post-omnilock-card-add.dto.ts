import { IsOptional, IsString } from 'class-validator';

export class PostOmnilockCardAddDto {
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
