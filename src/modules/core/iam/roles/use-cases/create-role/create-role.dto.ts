import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { IsValidRights } from 'src/modules/core/iam/rights/validators/is-valid-rights.validator';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class CreateRoleDto {
  @ApiProperty({
    type: String,
    description: 'Role name (e.g., ROOT, ADMIN)',
  })
  @IsString()
  name: string;

  @ApiPropertyOptional({
    enum: SETTINGS_ENTITY_EXTENSION_LIST_ENUM,
  })
  @IsOptional()
  @IsEnum(SETTINGS_ENTITY_EXTENSION_LIST_ENUM)
  extension?: SETTINGS_ENTITY_EXTENSION_LIST_ENUM;

  @ApiProperty({
    type: String,
    isArray: true,
    description: 'IAM rights granted to this role',
  })
  @IsArray()
  @IsString({ each: true })
  @IsValidRights()
  rights: string[];

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  userIds?: number[];
}
