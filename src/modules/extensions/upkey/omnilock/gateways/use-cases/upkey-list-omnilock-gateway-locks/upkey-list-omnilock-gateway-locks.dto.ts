import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';
import { OmnilockListGatewayLocksResponseDto } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateway-locks/omnilock-list-gateway-locks.dto';

export class UpkeyListOmnilockGatewayLocksDto {
  @ApiProperty({ description: 'Omnilock gateway ID', example: 780762 })
  @Type(() => Number)
  @IsNumber()
  gateway: number;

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

export type UpkeyListOmnilockGatewayLocksResponseDto =
  OmnilockListGatewayLocksResponseDto;
