import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateGatewaySlotDto {
  @ApiProperty({
    type: String,
    example: 'Gateway Slot 1',
    description: 'Name of the gateway slot',
  })
  @IsString()
  name: string;

  @ApiPropertyOptional({
    type: String,
    example: 'Main gateway slot for building A',
    description: 'Description of the gateway slot',
  })
  @IsOptional()
  @IsString()
  description?: string;
}
