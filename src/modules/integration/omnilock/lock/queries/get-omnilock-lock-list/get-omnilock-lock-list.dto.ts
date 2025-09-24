import { IsString, IsOptional } from 'class-validator';

// If no parameter is provided, the Omnilock manager obtains the credentials from the database.

export class GetOmnilockLockListDto {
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
}
