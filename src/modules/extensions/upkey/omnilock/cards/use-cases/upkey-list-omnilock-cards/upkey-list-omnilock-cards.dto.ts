import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';
import { OmnilockListCardsResponseDto } from 'src/modules/integrations/omnilock/modules/cards/use-cases/omnilock-list-cards/omnilock-list-cards.dto';

export class UpkeyListOmnilockCardsDto {
  @ApiProperty({
    description: 'Omnilock lock ID',
    example: 8278629,
  })
  @Type(() => Number)
  @IsNumber()
  lockId: number;

  @ApiPropertyOptional({ description: 'First page number', example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  firstPage?: number;

  @ApiPropertyOptional({ description: 'Items per page', example: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  itemsPerPage?: number;
}

export type UpkeyListOmnilockCardsResponseDto = OmnilockListCardsResponseDto;
