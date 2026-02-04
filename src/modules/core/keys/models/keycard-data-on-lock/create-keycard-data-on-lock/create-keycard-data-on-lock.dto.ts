import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateKeycardDataOnLockDto {
  @Type(() => Number)
  @IsNumber()
  methodId: number;

  @Type(() => Number)
  @IsNumber()
  lockSlotId: number;

  @IsString()
  @IsNotEmpty()
  cardNumber: string;
}
