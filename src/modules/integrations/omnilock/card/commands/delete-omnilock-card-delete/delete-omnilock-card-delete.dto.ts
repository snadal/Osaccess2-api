import { IsOptional, IsString } from 'class-validator';

export class DeleteOmnilockCardDeleteDto {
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
  card: string;

  @IsOptional()
  @IsString()
  type: string;
}
