import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber } from 'class-validator';

export class DeleteSubSpaceDto {
  @ApiProperty({
    type: Number,
    required: true,
    description: 'SubSpace ID to delete',
  })
  @Type(() => Number)
  @IsNumber()
  id: number;
}
