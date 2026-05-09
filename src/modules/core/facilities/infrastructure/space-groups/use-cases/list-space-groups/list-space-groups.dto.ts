import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { CommonPaginationDto } from 'src/shared/common/dto/common-pagination.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import {
  SPACE_GROUP_ENTITY_FIELDS_ENUM,
  SPACE_GROUP_ENTITY_INCLUDE_ENUM,
} from '../../entities/space-group.entity';

export class ListSpaceGroupsDto extends CommonPaginationDto {
  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeDeleted?: boolean;

  @ApiPropertyOptional({
    enum: SPACE_GROUP_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(SPACE_GROUP_ENTITY_FIELDS_ENUM, { each: true })
  fields?: SPACE_GROUP_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: SPACE_GROUP_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(SPACE_GROUP_ENTITY_INCLUDE_ENUM, { each: true })
  includeRelations?: SPACE_GROUP_ENTITY_INCLUDE_ENUM[];
}
