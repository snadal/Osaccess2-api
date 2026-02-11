import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockListCardsDto {
  @ApiPropertyOptional({
    description: 'Omnilock client ID',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  clientId?: string;

  @ApiPropertyOptional({
    description: 'Omnilock token',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  token?: string;

  @ApiProperty({
    description: 'Card ID',
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  ID: number;

  @ApiPropertyOptional({
    description: 'First page number',
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  firstPage?: number;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  itemsPerPage?: number;
}

export interface OmnilockListCardsResponseDto
  extends OmnilockHttpClientResponseDto {
  total?: number;
  pages?: number;
  pageNo?: number;
  pageSize?: number;
  list?: Array<{
    lockId?: number;
    cardName?: string;
    endDate?: number;
    cardId?: number;
    cardType?: number;
    cardNumber?: string;
    startDate?: number;
    senderUsername?: string;
    status?: number;
  }>;
}

// Success response example:
/*
{
    "total": 1,
    "pages": 1,
    "pageNo": 1,
    "pageSize": 1,
    "list": [
        {
            "lockId": 8278629,
            "cardName": "Test Update",
            "endDate": 1765929600000,
            "cardId": 1802609,
            "cardType": 1,
            "cardNumber": "2418355488",
            "startDate": 1765843200000,
            "senderUsername": "danielbarreto",
            "status": 1
        }
    ]
}
*/
