import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';
import { OmnilockDeletePasswordResponseDto } from 'src/modules/integrations/omnilock/modules/passwords/use-cases/omnilock-delete-password/omnilock-delete-password.dto';

export class UpkeyDeleteOmnilockLockPasswordDto {
  @ApiProperty({
    description: 'Omnilock lock ID',
    example: 8278629,
  })
  @Type(() => Number)
  @IsNumber()
  lockId: number;

  @ApiProperty({
    description: 'Omnilock keyboard password ID (`keyboardPwdId` / `passID`)',
    example: 6021830,
  })
  @Type(() => Number)
  @IsNumber()
  keyboardPwdId: number;

  @ApiPropertyOptional({
    description: 'Password type (Omnilock `type`)',
    example: 3,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  type?: number;
}

export type UpkeyDeleteOmnilockLockPasswordResponseDto =
  OmnilockDeletePasswordResponseDto;
