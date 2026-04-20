import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import {
  CreateSchedulerRestrictionDto,
  CreateSchedulerTimeRangeDto,
} from 'src/modules/core/access/access-schedulers/use-cases/create-scheduler/create-scheduler.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class StaffManagementCreateSchedulerDto {
  @ApiProperty({
    type: String,
    description: 'Scheduler name',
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
    type: CreateSchedulerTimeRangeDto,
    isArray: true,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => CreateSchedulerTimeRangeDto)
  timeRanges: CreateSchedulerTimeRangeDto[];

  @ApiProperty({
    type: CreateSchedulerRestrictionDto,
  })
  @ValidateNested()
  @Type(() => CreateSchedulerRestrictionDto)
  restriction: CreateSchedulerRestrictionDto;

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  userIds?: number[];
}
