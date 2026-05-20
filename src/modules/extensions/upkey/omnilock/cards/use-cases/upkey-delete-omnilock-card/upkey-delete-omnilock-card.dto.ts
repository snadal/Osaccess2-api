import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';
import { OmnilockDeleteCardResponseDto } from 'src/modules/integrations/omnilock/modules/cards/use-cases/omnilock-delete-card/omnilock-delete-card.dto';

export class UpkeyDeleteOmnilockCardDto {
  @ApiProperty({
    description: 'Omnilock lock ID',
    example: 8278629,
  })
  @Type(() => Number)
  @IsNumber()
  lockId: number;

  @ApiProperty({
    description: 'Card number',
    example: 2418355488,
  })
  @Type(() => Number)
  @IsNumber()
  card: number;

  @ApiPropertyOptional({ description: 'Card type', example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  type?: number;
}

export type UpkeyDeleteOmnilockCardResponseDto = OmnilockDeleteCardResponseDto;
