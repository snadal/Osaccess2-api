import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';

export class DeleteAccessKeycardDataOnLockDto {
  @ApiProperty({
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id: number;
}
