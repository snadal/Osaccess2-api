import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import {
  LOCK_SLOT_RECORD_ENTITY_FIELDS_ENUM,
  LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM,
} from '../../entities/lock-slot-record.entity';

export class GetLockSlotRecordDto {
  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional() // Optional for url path parameters
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  externalId?: string;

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
