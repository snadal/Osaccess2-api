import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsString } from 'class-validator';
import { OmnilockUploadGatewayDetailResponseDto } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-upload-gateway-detail/omnilock-upload-gateway-detail.dto';

export class UpkeyUploadOmnilockGatewayDetailDto {
  @ApiProperty({ description: 'Omnilock gateway ID', example: 780762 })
  @Type(() => Number)
  @IsNumber()
  gateway: number;

  @ApiProperty({ description: 'Model number', example: 'G2' })
  @IsString()
  modelNum: string;

  @ApiProperty({ description: 'Hardware revision', example: '1.0' })
  @IsString()
  hardwareRevision: string;

  @ApiProperty({ description: 'Firmware revision', example: '2.1.0' })
  @IsString()
  firmwareRevision: string;

  @ApiProperty({ description: 'Network name (SSID)', example: 'Hotel-WiFi' })
  @IsString()
  networkName: string;
}

export type UpkeyUploadOmnilockGatewayDetailResponseDto =
  OmnilockUploadGatewayDetailResponseDto;
