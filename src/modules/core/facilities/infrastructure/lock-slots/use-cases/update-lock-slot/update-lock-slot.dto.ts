import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils';

export class UpdateLockSlotDto {
  @ApiProperty({ type: Number, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  name?: string;

  @ApiProperty({ type: Number, required: false })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @Type(() => Number)
  @IsNumber()
  subSpaceId?: number;

  @ApiProperty({ type: Number, required: false, description: 'ID del lock' })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @Type(() => Number)
  @IsNumber()
  lockId?: number;

  @ApiProperty({
    type: Number,
    required: false,
    description: 'Contador de inicializaciones',
    example: 0,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @Type(() => Number)
  @IsNumber()
  initializationCounter?: number;

  @ApiProperty({
    type: Number,
    required: false,
    description: 'Auto lock time in seconds',
    example: 5,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @Type(() => Number)
  @IsNumber()
  autoLockTime?: number;

  @ApiProperty({ type: Boolean, required: false, example: false })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  hasSound?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
    example: false,
    description: 'Security device (e.g. safe / strongbox)',
  })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  isSecurityDevice?: boolean;

  @ApiProperty({ type: Boolean, required: false, example: false })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  hasClockwiseOpening?: boolean;

  @ApiProperty({ type: Boolean, required: false, example: true })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  canGuestSkipPrivacyLock?: boolean;
}
