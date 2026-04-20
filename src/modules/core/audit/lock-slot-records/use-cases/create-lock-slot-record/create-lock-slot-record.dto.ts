import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsDate, IsNumber, IsOptional, IsString } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class CreateLockSlotRecordDto {
  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  lockId: number; // externalId from Lock

  @ApiProperty({
    type: Number,
  })
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  serverDate: number;

  @ApiProperty({
    type: Number,
  })
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  lockDate: number;

  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  recordType: number;

  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  success: number;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  keyboardPwd?: string;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  username?: string;
}
