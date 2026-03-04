import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateJobDto {
  @ApiProperty({
    type: Number,
    example: 1,
    description: 'ID of the key this job belongs to',
  })
  @Type(() => Number)
  @IsNumber()
  keyId: number;

  @ApiPropertyOptional({
    type: String,
    description: 'Job name',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    type: String,
    description: 'Queue name',
  })
  @IsOptional()
  @IsString()
  queueName?: string;

  @ApiPropertyOptional({
    type: String,
    description: 'Job status',
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({
    type: Object,
    description: 'Job payload data',
  })
  @IsOptional()
  @IsObject()
  payload?: object;
}
