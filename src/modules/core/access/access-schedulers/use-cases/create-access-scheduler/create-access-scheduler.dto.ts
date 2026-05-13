import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { ACCESS_SCHEDULER_RESTRICTION_TYPE_ENUM } from 'src/modules/core/access/access-schedulers/entities/access-scheduler.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

const TIME_RANGE_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

export class CreateAccessSchedulerTimeRangeDto {
  @ApiProperty({
    type: String,
    example: '09:00',
  })
  @IsString()
  @Matches(TIME_RANGE_REGEX)
  startTime: string;

  @ApiProperty({
    type: String,
    example: '18:00',
  })
  @IsString()
  @Matches(TIME_RANGE_REGEX)
  endTime: string;
}

export class CreateAccessSchedulerRestrictionDto {
  @ApiProperty({
    enum: ACCESS_SCHEDULER_RESTRICTION_TYPE_ENUM,
    default: ACCESS_SCHEDULER_RESTRICTION_TYPE_ENUM.NONE,
  })
  @IsEnum(ACCESS_SCHEDULER_RESTRICTION_TYPE_ENUM)
  type: ACCESS_SCHEDULER_RESTRICTION_TYPE_ENUM;

  @ApiPropertyOptional({
    type: String,
    isArray: true,
    description: 'Week day labels selected in frontend (e.g. Lun, Mar, ...)',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  weekDays?: string[];

  @ApiPropertyOptional({
    type: String,
    description: 'Month in YYYY-MM format',
    example: '2026-02',
  })
  @IsOptional()
  @IsString()
  @Matches(MONTH_REGEX)
  month?: string | null;

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
    description: 'Days selected in month restriction mode',
  })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  @Min(1, { each: true })
  @Max(31, { each: true })
  monthDays?: number[];
}

export class CreateAccessSchedulerDto {
  @ApiPropertyOptional({
    enum: SETTINGS_ENTITY_EXTENSION_LIST_ENUM,
  })
  @IsEnum(SETTINGS_ENTITY_EXTENSION_LIST_ENUM)
  extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM;

  @ApiProperty({
    type: String,
    description: 'Access scheduler name',
  })
  @IsString()
  name: string;

  @ApiPropertyOptional({
    type: Boolean,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;

  @ApiProperty({
    type: CreateAccessSchedulerTimeRangeDto,
    isArray: true,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => CreateAccessSchedulerTimeRangeDto)
  timeRanges: CreateAccessSchedulerTimeRangeDto[];

  @ApiProperty({
    type: CreateAccessSchedulerRestrictionDto,
  })
  @ValidateNested()
  @Type(() => CreateAccessSchedulerRestrictionDto)
  restriction: CreateAccessSchedulerRestrictionDto;

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  userIds?: number[];
}
