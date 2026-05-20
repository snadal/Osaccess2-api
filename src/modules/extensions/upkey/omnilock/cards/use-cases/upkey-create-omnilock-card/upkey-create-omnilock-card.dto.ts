import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { OmnilockCreateCardResponseDto } from 'src/modules/integrations/omnilock/modules/cards/use-cases/omnilock-create-card/omnilock-create-card.dto';

export class UpkeyCreateOmnilockCardDto {
  @ApiProperty({ description: 'Omnilock lock ID', example: 8278629 })
  @Type(() => Number)
  @IsNumber()
  lockId: number;

  @ApiProperty({ description: 'Card number', example: 2418355488 })
  @Type(() => Number)
  @IsNumber()
  cardNumber: number;

  @ApiPropertyOptional({ description: 'Card name', example: 'Guest card' })
  @IsOptional()
  @IsString()
  cardName?: string;

  @ApiProperty({ description: 'Start date', example: '2026-01-01' })
  @IsString()
  startDate: string;

  @ApiProperty({ description: 'End date', example: '2026-01-05' })
  @IsString()
  endDate: string;

  @ApiPropertyOptional({ description: 'Card type', example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  type?: number;
}

export type UpkeyCreateOmnilockCardResponseDto = OmnilockCreateCardResponseDto;
