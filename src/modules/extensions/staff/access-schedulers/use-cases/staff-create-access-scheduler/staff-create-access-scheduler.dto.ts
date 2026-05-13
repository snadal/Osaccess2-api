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
  CreateAccessSchedulerRestrictionDto,
  CreateAccessSchedulerTimeRangeDto,
} from 'src/modules/core/access/access-schedulers/use-cases/create-access-scheduler/create-access-scheduler.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class StaffCreateAccessSchedulerDto {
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
