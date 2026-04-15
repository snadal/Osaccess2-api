import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateAccessProvisioningTaskDto {
  @ApiProperty({
    type: Number,
    example: 1,
    description:
      'ID of the access-key this access-provisioning-task belongs to',
  })
  @Type(() => Number)
  @IsNumber()
  keyId: number;

  @ApiPropertyOptional({
    type: String,
    description: 'AccessProvisioningTask name',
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
    description: 'AccessProvisioningTask status',
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({
    type: Object,
    description: 'AccessProvisioningTask payload data',
  })
  @IsOptional()
  @IsObject()
  payload?: object;
}
