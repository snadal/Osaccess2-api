import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsArray, IsNumber, ValidateNested } from 'class-validator';
import {
  OmnilockSynchronizeLockRecordItemDto,
  OmnilockSynchronizeLockResponseDto,
} from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-synchronize-lock/omnilock-synchronize-lock.dto';

export class UpkeySynchronizeOmnilockLockDto {
  @ApiProperty({
    description: 'Omnilock lock ID',
    example: 8307979,
  })
  @Type(() => Number)
  @IsNumber()
  lockId: number;

  @ApiProperty({
    description: 'Lock operation records to synchronize',
    type: [OmnilockSynchronizeLockRecordItemDto],
  })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return value;
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OmnilockSynchronizeLockRecordItemDto)
  records: OmnilockSynchronizeLockRecordItemDto[];
}

export type UpkeySynchronizeOmnilockLockResponseDto =
  OmnilockSynchronizeLockResponseDto;
