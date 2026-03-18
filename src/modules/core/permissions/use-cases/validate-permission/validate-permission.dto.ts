import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';

export class ValidatePermissionDto {
  @ApiProperty({
    type: Number,
    description: 'Permission ID to validate',
  })
  @Type(() => Number)
  @IsNumber()
  id: number;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Include permission details in response',
  })
  @IsOptional()
  includeDetails?: boolean;
}
