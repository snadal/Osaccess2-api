import {
  IsOptional,
  IsString,
} from 'class-validator';

export class GetOmnilockKeyListDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsOptional()
  @IsString()
  firstPage?: string;

  @IsOptional()
  @IsString()
  itemsPerPage?: string;

  @IsOptional()
  @IsString()
  sdkVersion?: string;


}

