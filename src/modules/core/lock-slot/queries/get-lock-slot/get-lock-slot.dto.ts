import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  COMMON_GET_LIST_STATUS_ENUM,
  LOCK_SLOT_ENTITY_FIELDS_ENUM,
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetLockSlotDto {
  // === FILTERS ===

  /** Filter by lockSlot ID */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  id?: number;

  /** Filter by lockSlot status */
  @IsOptional()
  @IsEnum(COMMON_GET_LIST_STATUS_ENUM)
  status?: COMMON_GET_LIST_STATUS_ENUM;

  /** Filter by lockSlot name */
  @IsOptional()
  @IsString()
  name?: string;

  // === OPTIONS ===

  /** Specify fields to include in the response */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(LOCK_SLOT_ENTITY_FIELDS_ENUM, { each: true })
  fields?: LOCK_SLOT_ENTITY_FIELDS_ENUM[];

  /** Include related entities */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(LOCK_SLOT_ENTITY_INCLUDE_ENUM, { each: true })
  include?: LOCK_SLOT_ENTITY_INCLUDE_ENUM[];
}
