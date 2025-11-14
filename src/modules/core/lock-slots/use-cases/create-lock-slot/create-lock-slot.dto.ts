import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateLockSlotDto {
  @ApiProperty({
    type: Number,
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  subSpaceId: number;

  @ApiPropertyOptional({
    type: String,
    example: 'Main Entrance',
  })
  @IsOptional()
  @IsString()
  name?: string;
}
