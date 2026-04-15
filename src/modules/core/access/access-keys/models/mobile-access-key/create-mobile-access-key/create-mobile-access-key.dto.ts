import { Type } from 'class-transformer';
import { IsNumber } from 'class-validator';

export class CreateMobileAccessKeyDto {
  @Type(() => Number)
  @IsNumber()
  accessCredentialId: number;

  @Type(() => Number)
  @IsNumber()
  lockSlotId: number;

  @Type(() => Number)
  @IsNumber()
  userId: number;
}
