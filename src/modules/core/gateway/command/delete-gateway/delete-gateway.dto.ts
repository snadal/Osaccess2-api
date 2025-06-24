import { IsNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class DeleteGatewayDto {
  @ApiProperty({
    type: Number,
    example: 1,
    description: 'ID of the gateway to delete',
  })
  @Type(() => Number)
  @IsNumber()
  id: number;

  @ApiProperty({
    type: Boolean,
    required: false,
    default: true,
    description: 'Whether to cascade delete related entities',
  })
  @IsOptional()
  cascade?: boolean = true;
} 