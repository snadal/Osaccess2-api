import { IsString, IsOptional, IsEnum, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { BLOCK_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

export class PostBlockDto {
  @IsEnum(BLOCK_ENTITY_TYPE_ENUM)
  type: BLOCK_ENTITY_TYPE_ENUM;

  // This is optional because it is not required for zone type.
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  index?: number;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  // Delete then, this is calculated.
  /*  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  blockNo: number; */
}
