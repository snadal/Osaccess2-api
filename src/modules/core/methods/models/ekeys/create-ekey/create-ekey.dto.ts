import { IsNumber, IsArray } from 'class-validator';
import { Type } from 'class-transformer';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { Method } from 'src/modules/core/methods/entities/method.entity';

export class CreateEKeyDto {
  @IsNumber()
  methodId: number;

  method: Method;

  lockSlotsWithLock: LockSlot[];
}
