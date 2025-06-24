import { IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class DeleteSpaceDto {
  @ApiProperty({
    type: Boolean,
    required: false,
    default: true,
    description: 'Whether to cascade delete related entities',
  })
  @IsOptional()
  cascade?: boolean = true;
} 