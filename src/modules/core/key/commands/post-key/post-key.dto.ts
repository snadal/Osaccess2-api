import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class PostKeyDto {
  @ApiProperty({
    type: Number,
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  methodId: number;

  @ApiProperty({
    type: Number,
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  lockSlotId: number;

  @ApiProperty({
    type: String,
    example: 'Passcode Code, Miffare Classic Card UID',
  })
  @IsOptional()
  @IsString()
  value?: string;
}
