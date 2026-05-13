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
  CreateAccessSchedulerRestrictionDto,
  CreateAccessSchedulerTimeRangeDto,
} from 'src/modules/core/access/access-schedulers/use-cases/create-access-scheduler/create-access-scheduler.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

/** Request body for {@code PUT .../extensions/staff/access-schedulers/:id}. Resource id is only in the URL path, not in JSON. */
export class StaffUpdateAccessSchedulerDto {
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
    type: CreateAccessSchedulerTimeRangeDto,
    isArray: true,
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => CreateAccessSchedulerTimeRangeDto)
  timeRanges?: CreateAccessSchedulerTimeRangeDto[];

  @ApiPropertyOptional({
    type: CreateAccessSchedulerRestrictionDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateAccessSchedulerRestrictionDto)
  restriction?: CreateAccessSchedulerRestrictionDto;

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  userIds?: number[];
}

/** Validated body plus route {@code id} (controller merges before core update). */
export type StaffUpdateAccessSchedulerCommand =
  StaffUpdateAccessSchedulerDto & {
    id: number;
  };
