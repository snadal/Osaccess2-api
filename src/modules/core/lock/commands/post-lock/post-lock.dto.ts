import { Transform } from 'class-transformer';
import { IsString, IsNotEmpty, IsOptional, IsNumber } from 'class-validator';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostLockDto {
  /** ID of the Lock Slot */
  @IsNotEmpty()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  lockSlotId: number;

  /** Data associated with the lock */
  @IsNotEmpty()
  @IsString()
  data: string;

  /** Optional External ID */ // PARAS A USECASE LLAMANDO LOCK INITIALIZE PERO DEJAR POR SI SE METE MANUALMENTE.
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  externalId?: number;  // Omnilock LockId.

  //shouldOverride?: boolean; // NEED to be ONE TO MANY with LockSlot.
}
