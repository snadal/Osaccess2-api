import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsString } from 'class-validator';

export class CreateGatewayDto {
  @ApiProperty({
    type: String,
    example: 'AA:BB:CC:DD:EE:FF',
    description: 'MAC address of the gateway',
  })
  @IsString()
  macAddress: string;

  @ApiProperty({
    type: Number,
    example: '1',
    description: 'ID of the gateway slot to associate with this gateway',
  })
  @IsNumber()
  @Type(() => Number)
  gatewaySlotId: number;
}
