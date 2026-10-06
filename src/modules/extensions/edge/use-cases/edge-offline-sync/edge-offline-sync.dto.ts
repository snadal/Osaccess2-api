import { ApiProperty } from '@nestjs/swagger';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsString } from 'class-validator';
import { MAX_EDGE_SYNC_DATES } from 'src/modules/extensions/edge/shared/edge-offline-sync.types';

export class EdgeOfflineSyncDto {
  @ApiProperty({
    type: [String],
    example: ['2026-10-20', '2026-10-21', '2026-10-22', '2026-10-23'],
    description:
      'Checkout dates (YYYY-MM-DD). Each window runs from 00:00 local on the previous day through 12:00 local on the checkout date.',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_EDGE_SYNC_DATES)
  @IsString({ each: true })
  dates: string[];
}
