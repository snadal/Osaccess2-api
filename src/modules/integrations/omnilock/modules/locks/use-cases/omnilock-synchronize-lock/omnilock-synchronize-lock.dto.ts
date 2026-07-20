import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockSynchronizeLockRecordItemDto {
  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  accessoryElectricQuantity?: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  deleteDate?: number;

  @ApiPropertyOptional({ example: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  electricQuantity?: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  keyId?: number;

  @ApiProperty({ example: 1750605115000 })
  @Type(() => Number)
  @IsNumber()
  operateDate: number;

  @ApiPropertyOptional({ example: '480963906' })
  @IsOptional()
  @IsString()
  password?: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  recordId?: number;

  @ApiProperty({ example: 17 })
  @Type(() => Number)
  @IsNumber()
  recordType: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  uid?: number;
}

export class OmnilockSynchronizeLockDto {
  @ApiPropertyOptional({
    description: 'Omnilock client ID',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  clientId?: string;

  @ApiPropertyOptional({
    description: 'Omnilock access token',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  token?: string;

  @ApiProperty({
    description: 'Omnilock lock ID',
    example: 8307979,
  })
  @Type(() => Number)
  @IsNumber()
  ID: number;

  @ApiProperty({
    description:
      'Lock operation records to synchronize (sent to Omnilock as a JSON string)',
    type: [OmnilockSynchronizeLockRecordItemDto],
  })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return value;
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OmnilockSynchronizeLockRecordItemDto)
  records: OmnilockSynchronizeLockRecordItemDto[];
}

export type OmnilockSynchronizeLockResponseDto = OmnilockHttpClientResponseDto;
