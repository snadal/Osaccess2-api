import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class PostGatewaySlotDto {
  @ApiProperty({
    type: String,
    example: 'Gateway Slot 1',
    description: 'Name of the gateway slot',
  })
  @IsString()
  name: string;

  @ApiProperty({
    type: String,
    example: 'Main gateway slot for building A',
    description: 'Description of the gateway slot',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;
}
