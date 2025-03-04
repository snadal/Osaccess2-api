import { IsString, IsNotEmpty, IsEnum, IsOptional } from 'class-validator';

export class PostSubSpaceDto {
  @IsString()
  @IsNotEmpty()
  @IsEnum(['default', 'adjacent'])
  type: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsNotEmpty()
  spaceId: string;
}
