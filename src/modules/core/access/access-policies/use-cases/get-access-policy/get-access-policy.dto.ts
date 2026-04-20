import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  ACCESS_POLICY_ENTITY_FIELDS_ENUM,
  ACCESS_POLICY_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class GetAccessPolicyDto {
  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional() // Optional for url path parameters
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiPropertyOptional({
    type: String,
    description: 'Reservation code (access-policy code) like MD3X-DX42',
  })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeDeleted?: boolean;

  @ApiPropertyOptional({
    enum: ACCESS_POLICY_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(ACCESS_POLICY_ENTITY_FIELDS_ENUM, { each: true })
  fields?: ACCESS_POLICY_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: ACCESS_POLICY_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(ACCESS_POLICY_ENTITY_INCLUDE_ENUM, { each: true })
  includeRelations?: ACCESS_POLICY_ENTITY_INCLUDE_ENUM[];
}
