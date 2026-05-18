import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import {
  ACCESS_POLICY_ENTITY_FIELDS_ENUM,
  ACCESS_POLICY_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class GetHotelGuestReservationDto {
  @ApiPropertyOptional({ type: Boolean })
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
