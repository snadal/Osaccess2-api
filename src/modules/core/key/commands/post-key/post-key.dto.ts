import { IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class PostKeyDto {
  @Type(() => Number)
  @IsNumber()
  methodId: number;

  @Type(() => Number)
  @IsNumber()
  lockSlotId: number;
}
