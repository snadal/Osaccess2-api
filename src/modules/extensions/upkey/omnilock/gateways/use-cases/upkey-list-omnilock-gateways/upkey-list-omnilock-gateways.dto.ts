import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';
import { OmnilockListGatewaysResponseDto } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateways/omnilock-list-gateways.dto';

export class UpkeyListOmnilockGatewaysDto {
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

export type UpkeyListOmnilockGatewaysResponseDto =
  OmnilockListGatewaysResponseDto;
