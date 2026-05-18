import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsString, MinLength } from 'class-validator';

export class PostHotelGuestReservationRemoteOpeningDto {
  @ApiProperty({ type: String, description: 'Access-policy reservation code' })
  @IsString()
  @MinLength(1)
  code: string;

  @ApiProperty({ type: Number, description: 'Lock slot to open remotely' })
  @Type(() => Number)
  @IsNumber()
  lockSlotId: number;
}
