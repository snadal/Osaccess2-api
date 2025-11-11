import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber } from 'class-validator';

export class DeleteCardReaderDto {
  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  id: number;
}
