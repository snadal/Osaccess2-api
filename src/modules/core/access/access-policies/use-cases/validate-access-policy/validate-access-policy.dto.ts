import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';

export class ValidateAccessPolicyDto {
  @ApiProperty({
    type: Number,
    description: 'AccessPolicy ID to validate',
  })
  @Type(() => Number)
  @IsNumber()
  id: number;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Include access-policy details in response',
  })
  @IsOptional()
  includeDetails?: boolean;
}
