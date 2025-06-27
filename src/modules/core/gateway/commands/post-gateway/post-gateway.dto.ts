import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PostGatewayDto {
  @ApiProperty({
    type: String,
    example: 'AA:BB:CC:DD:EE:FF',
    description: 'MAC address of the gateway',
  })
  @IsString()
  @IsNotEmpty()
  macAddress: string;

  @ApiProperty({
    type: String,
    example: '1',
    description: 'ID of the gateway slot to associate with this gateway',
  })
  @IsString()
  @IsNotEmpty()
  gatewaySlotId: string;
}
