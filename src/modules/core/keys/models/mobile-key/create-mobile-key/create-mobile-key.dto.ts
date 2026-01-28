import { Type } from 'class-transformer';
import { IsNumber } from 'class-validator';

export class CreateMobileKeyDto {
  @Type(() => Number)
  @IsNumber()
  methodId: number;

  @Type(() => Number)
  @IsNumber()
  lockSlotId: number;

  @Type(() => Number)
  @IsNumber()
  userId: number;
}
