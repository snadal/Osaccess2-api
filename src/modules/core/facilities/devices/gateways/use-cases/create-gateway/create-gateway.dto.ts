import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils';

export class CreateGatewayDto {
  @ApiProperty({
    type: String,
    example: 'Main gateway',
    description: 'Display name of the gateway',
  })
  @IsString()
  name: string;

  @ApiPropertyOptional({
    type: String,
    example: 'Lobby',
    description: 'Physical or logical location',
  })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({
    type: String,
    example: 'GW-01',
    description: 'Friendly alias',
  })
  @IsOptional()
  @IsString()
  alias?: string;

  @ApiPropertyOptional({
    type: String,
    example: '1.2.3',
    description: 'Firmware or gateway version',
  })
  @IsOptional()
  @IsString()
  version?: string;

  @ApiPropertyOptional({
    type: String,
    example: 'AA:BB:CC:DD:EE:FF',
    description: 'MAC address of the gateway',
  })
  @IsOptional()
  @IsString()
  macAddress?: string;

  @ApiPropertyOptional({
    type: Number,
    example: 780762,
    description: 'Omnilock gateway ID',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @Type(() => Number)
  @IsNumber()
  externalId?: number;
}
