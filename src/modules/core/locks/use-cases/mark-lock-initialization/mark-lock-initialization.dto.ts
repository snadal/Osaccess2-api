import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class MarkLockInitializationDto {
  @ApiProperty({
    type: Boolean,
    description: 'Indicates if the lock initialization was successful',
    example: true,
  })
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  success: boolean;
}
