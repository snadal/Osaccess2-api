// Filter by LockSlotIds array.
// Filter by KeyIds array.
// CreatedAtStart - CreatedAtEnd.
// LockDateStart - LockDateEnd. // Important! NO use ServerDate. LockDate is UTC!

import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsDate,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonGetListExtendDto } from 'src/modules/core/common/dto-extend/common-get-list-extend.dto';

export class GetLockSlotActivityListDto extends CommonGetListExtendDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  lockIds?: number;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToDate(value))
  @IsDate()
  lockDateStart?: Date;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToDate(value))
  @IsDate()
  lockDateEnd?: Date;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  recordTypes?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  success?: number;

  @IsOptional()
  @IsString()
  keyboardPwd?: string;

  @IsOptional()
  @IsString()
  username?: string;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  keyIds?: number[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  lockSlotIds?: number[];
}
