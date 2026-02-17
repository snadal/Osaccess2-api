import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsString, MinLength } from 'class-validator';

export class PostHotelManagementRemoteOpeningDto {
  @ApiProperty({
    type: String,
    description: 'Reservation code (e.g. from guest link)',
    example: 'ABC',
  })
  @IsString()
  @MinLength(1, { message: 'code is required' })
  code: string;

  @ApiProperty({
    type: Number,
    description:
      'Lock slot ID to open (must belong to the reservation MOBILE_KEY method)',
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  lockSlotId: number;
}
