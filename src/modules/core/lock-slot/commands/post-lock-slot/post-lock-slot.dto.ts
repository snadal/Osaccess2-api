import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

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
