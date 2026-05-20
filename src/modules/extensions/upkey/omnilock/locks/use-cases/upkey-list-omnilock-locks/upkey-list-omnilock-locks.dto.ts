import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';
import { OmnilockListLocksResponseDto } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-list-locks/omnilock-list-locks.dto';

export class UpkeyListOmnilockLocksDto {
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
    example: 20,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  itemsPerPage?: number;
}

export type UpkeyListOmnilockLocksResponseDto = OmnilockListLocksResponseDto;
