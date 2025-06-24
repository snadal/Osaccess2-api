import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class DeleteGatewaySlotDto {
  @ApiProperty({
    type: String,
    example: '1',
    description: 'ID of the gateway slot to delete',
  })
  @IsString()
  id: string;

  @ApiProperty({
    type: Boolean,
    required: false,
    default: true,
    description: 'Whether to cascade delete related entities',
  })
  @IsOptional()
  cascade?: boolean = true;
} 