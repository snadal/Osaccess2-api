import { IsOptional, IsString } from 'class-validator';

export class DeleteOmnilockCardDeleteByUidDto {
  @IsOptional()
  @IsString()
  clientId: string;

  @IsOptional()
  @IsString()
  token: string;

  @IsOptional()
  @IsString()
  ID: string;

  @IsOptional()
  @IsString()
  cardNumber: string;


}
