import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
  CommonPaginationDto,
} from 'src/shared/common/dto/common-pagination.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import {
  LOCK_SLOT_RECORD_ENTITY_FIELDS_ENUM,
  LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM,
  LOCK_SLOT_RECORD_ENTITY_RECORD_TYPE_ENUM,
} from '../../entities/lock-slot-record.entity';

export class ListLockSlotRecordsDto extends CommonPaginationDto {
  /** Default: newest opening first. Client may still override via query. */
  @ApiPropertyOptional({
    enum: COMMON_PAGINATION_SORT_ENUM,
    example: COMMON_PAGINATION_SORT_ENUM.LOCK_DATE,
  })
  @IsOptional()
  @IsEnum(COMMON_PAGINATION_SORT_ENUM)
  sort?: COMMON_PAGINATION_SORT_ENUM = COMMON_PAGINATION_SORT_ENUM.LOCK_DATE;

  @ApiPropertyOptional({
    enum: COMMON_PAGINATION_ORDER_ENUM,
    example: COMMON_PAGINATION_ORDER_ENUM.DESC,
  })
  @IsOptional()
  @IsEnum(COMMON_PAGINATION_ORDER_ENUM)
  order?: COMMON_PAGINATION_ORDER_ENUM = COMMON_PAGINATION_ORDER_ENUM.DESC;

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  lockIds?: number[];

  @ApiPropertyOptional({
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  createdAtStart?: Date;

  @ApiPropertyOptional({
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  createdAtEnd?: Date;

  @ApiPropertyOptional({
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  lockDateStart?: Date;

  @ApiPropertyOptional({
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  lockDateEnd?: Date;

  @ApiPropertyOptional({
    enum: LOCK_SLOT_RECORD_ENTITY_RECORD_TYPE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(LOCK_SLOT_RECORD_ENTITY_RECORD_TYPE_ENUM, { each: true })
  recordTypes?: LOCK_SLOT_RECORD_ENTITY_RECORD_TYPE_ENUM[];

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  success?: boolean;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  keyboardPwd?: string;

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  userIds?: number[];

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  accessPolicyIds?: number[];

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  accessCredentialIds?: number[];

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  keyIds?: number[];

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  buildingIds?: number[];

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  spacesIds?: number[];

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  subSpacesIds?: number[];

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  lockSlotIds?: number[];

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeSensitiveFields?: boolean;

  @ApiPropertyOptional({
    enum: LOCK_SLOT_RECORD_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(LOCK_SLOT_RECORD_ENTITY_FIELDS_ENUM, { each: true })
  fields?: LOCK_SLOT_RECORD_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => {
    const relations = ClassTransformerUtils.transformToStringArray(value);
    return relations?.map(relation =>
      relation === 'accessKey' ? 'key' : relation,
    );
  })
  @IsEnum(LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM, { each: true })
  includeRelations?: LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM[];

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeNestedChildren?: boolean;
}
