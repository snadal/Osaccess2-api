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
    type: Date,
  })
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  serverDate: Date;

  @ApiProperty({
    type: Date,
  })
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  lockDate: Date;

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
