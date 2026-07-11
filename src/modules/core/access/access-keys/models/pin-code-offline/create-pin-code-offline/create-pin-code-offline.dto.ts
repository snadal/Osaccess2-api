import { Type } from 'class-transformer';
import { IsNumber } from 'class-validator';

export class CreatePinCodeOfflineDto {
  @Type(() => Number)
  @IsNumber()
  accessCredentialId: number;

  @Type(() => Number)
  @IsNumber()
  lockSlotId: number;
}
