import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber } from 'class-validator';
import { OmnilockListLockPasswordsResponseDto } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-list-lock-passwords/omnilock-list-lock-passwords.dto';

export class UpkeyListOmnilockLockPasswordsDto {
  @ApiProperty({
    description: 'Omnilock lock ID',
    example: 8278629,
  })
  @Type(() => Number)
  @IsNumber()
  lockId: number;
}

export type UpkeyListOmnilockLockPasswordsResponseDto =
  OmnilockListLockPasswordsResponseDto;
