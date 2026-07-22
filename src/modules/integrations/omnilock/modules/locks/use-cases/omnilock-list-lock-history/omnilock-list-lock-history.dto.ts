import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockListLockHistoryDto {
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

  @ApiPropertyOptional({
    description: 'Page number',
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  pageNo?: number;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 20,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  pageSize?: number;
}

export interface OmnilockLockHistoryListItem {
  lockId?: number;
  serverDate?: number;
  recordType?: number;
  success?: number;
  keyboardPwd?: string;
  /** Some Omnilock payloads use this alias instead of `keyboardPwd`. */
  accessKeyboardPwd?: string;
  username?: string;
  lockDate?: number;
  owner?: string;
  electricQuantity?: number;
  lockAlias?: string;
}

export interface OmnilockListLockHistoryResponseDto
  extends OmnilockHttpClientResponseDto {
  total?: number;
  pages?: number;
  pageNo?: number;
  pageSize?: number;
  list?: OmnilockLockHistoryListItem[];
}
