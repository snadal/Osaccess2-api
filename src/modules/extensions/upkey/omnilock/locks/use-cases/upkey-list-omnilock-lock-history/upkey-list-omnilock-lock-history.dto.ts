import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';
import { OmnilockListLockHistoryResponseDto } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-list-lock-history/omnilock-list-lock-history.dto';

export class UpkeyListOmnilockLockHistoryDto {
  @ApiProperty({
    description: 'Omnilock lock ID',
    example: 8307979,
  })
  @Type(() => Number)
  @IsNumber()
  lockId: number;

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

export type UpkeyListOmnilockLockHistoryResponseDto =
  OmnilockListLockHistoryResponseDto;
