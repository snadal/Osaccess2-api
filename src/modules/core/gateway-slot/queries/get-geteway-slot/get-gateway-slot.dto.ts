import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { ApiProperty } from '@nestjs/swagger';

export class GetGatewaySlotDto {
  @ApiProperty({
    type: Number,
    required: false,
    description: 'ID of the gateway slot',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Name of the gateway slot',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Filter by active status',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    type: [String],
    required: false,
    description: 'Fields to include in the response',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsString({ each: true })
  fields?: string[];

  @ApiProperty({
    type: [String],
    required: false,
    description: 'Relations to include in the response (e.g., gateway)',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsString({ each: true })
  include?: string[];
} 