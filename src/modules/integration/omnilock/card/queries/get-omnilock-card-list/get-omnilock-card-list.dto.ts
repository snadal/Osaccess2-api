import { IsOptional, IsString } from 'class-validator';

export class GetOmnilockCardListDto {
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
  firstPage: string;

  @IsOptional()
  @IsString()
  itemsPerPage: string;
}
