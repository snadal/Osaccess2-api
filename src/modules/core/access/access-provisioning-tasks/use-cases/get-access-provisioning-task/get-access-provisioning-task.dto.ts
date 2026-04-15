import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsNumber, IsOptional } from 'class-validator';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/shared/common/dto/common-pagination.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import {
  ACCESS_PROVISIONING_TASK_ENTITY_FIELDS_ENUM,
  ACCESS_PROVISIONING_TASK_ENTITY_INCLUDE_ENUM,
} from '../../entities/access-provisioning-task.entity';

export class GetAccessProvisioningTaskDto {
  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeDeleted?: boolean;

  @ApiPropertyOptional({
    enum: ACCESS_PROVISIONING_TASK_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(ACCESS_PROVISIONING_TASK_ENTITY_FIELDS_ENUM, { each: true })
  fields?: ACCESS_PROVISIONING_TASK_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: COMMON_PAGINATION_SORT_ENUM,
  })
  @IsOptional()
  @IsEnum(COMMON_PAGINATION_SORT_ENUM)
  sort?: COMMON_PAGINATION_SORT_ENUM;

  @ApiPropertyOptional({
    enum: ACCESS_PROVISIONING_TASK_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(ACCESS_PROVISIONING_TASK_ENTITY_INCLUDE_ENUM, { each: true })
  includeRelations?: ACCESS_PROVISIONING_TASK_ENTITY_INCLUDE_ENUM[];
}
