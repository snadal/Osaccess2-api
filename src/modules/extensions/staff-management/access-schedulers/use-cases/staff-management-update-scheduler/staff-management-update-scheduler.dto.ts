import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
  ValidateNested,
} from 'class-validator';
import {
  CreateSchedulerRestrictionDto,
  CreateSchedulerTimeRangeDto,
} from 'src/modules/core/access/access-schedulers/use-cases/create-scheduler/create-scheduler.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class StaffManagementUpdateSchedulerDto {
  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  @MinLength(1, { message: 'Name cannot be empty' })
  name?: string;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isEnabled?: boolean;

  @ApiPropertyOptional({
    type: CreateSchedulerTimeRangeDto,
    isArray: true,
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => CreateSchedulerTimeRangeDto)
  timeRanges?: CreateSchedulerTimeRangeDto[];

  @ApiPropertyOptional({
    type: CreateSchedulerRestrictionDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateSchedulerRestrictionDto)
  restriction?: CreateSchedulerRestrictionDto;

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  userIds?: number[];
}
