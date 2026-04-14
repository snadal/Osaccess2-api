import { Type } from 'class-transformer';
import { IsNumber, IsString } from 'class-validator';

export class CreateAccessKeycardDataOnLockDto {
  @Type(() => Number)
  @IsNumber()
  accessCredentialId: number;

  @Type(() => Number)
  @IsNumber()
  lockSlotId: number;

  @IsString()
  cardNumber: string;
}
