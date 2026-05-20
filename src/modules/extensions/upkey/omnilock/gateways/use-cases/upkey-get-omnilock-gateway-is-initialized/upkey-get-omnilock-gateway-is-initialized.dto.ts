import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { OmnilockGetGatewayIsInitializedResponseDto } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-get-gateway-is-initialized/omnilock-get-gateway-is-initialized.dto';

export class UpkeyGetOmnilockGatewayIsInitializedDto {
  @ApiProperty({
    description: 'Gateway MAC address',
    example: 'A9:C1:43:1B:BB:0B',
  })
  @IsString()
  MAC: string;
}

export type UpkeyGetOmnilockGatewayIsInitializedResponseDto =
  OmnilockGetGatewayIsInitializedResponseDto;
