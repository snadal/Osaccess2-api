import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  COMMON_ENTITY_STATUS_ENUM,
  USER_ENTITY_FIELDS_ENUM,
  USER_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetUserDto {
  // === FILTERS ===

  /** Filter by user ID */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  id?: number;

  /** Filter by user email */
  @IsOptional()
  @IsString()
  email?: string;

  /** Filter by user status */
  @IsOptional()
  @IsEnum(COMMON_ENTITY_STATUS_ENUM)
  status?: COMMON_ENTITY_STATUS_ENUM;

  // === OPTIONS ===

  /** Specify fields to include in the response */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(USER_ENTITY_FIELDS_ENUM, { each: true })
  fields?: USER_ENTITY_FIELDS_ENUM[];

  /** Include related entities */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(USER_ENTITY_INCLUDE_ENUM, { each: true })
  include?: USER_ENTITY_INCLUDE_ENUM[];
}
