import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber } from 'class-validator';
import { OmnilockListGatewaysByLockResponseDto } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateways-by-lock/omnilock-list-gateways-by-lock.dto';

export class UpkeyListOmnilockGatewaysByLockDto {
  @ApiProperty({
    description: 'Omnilock lock ID',
    example: 8278629,
  })
  @Type(() => Number)
  @IsNumber()
  lockId: number;
}

export type UpkeyListOmnilockGatewaysByLockResponseDto =
  OmnilockListGatewaysByLockResponseDto;
