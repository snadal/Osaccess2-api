import { IsString, IsOptional, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class PostLockSlotDto {
  @ApiProperty({
    type: Number,
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  subSpaceId: number;

  @ApiProperty({
    type: String,
    example: 'Main Entrance',
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;
}
