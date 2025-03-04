import { Transform } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsNumber,
} from 'class-validator';

export class PostLockDto {
  @IsNotEmpty()
  @Transform(({ value }) => {
    const num = Number(value);
    return isNaN(num) ? value : num;
  })
  @IsNumber()
  externalId: number;

  @IsString()
  @IsNotEmpty()
  @IsEnum(['slim', 'smartpass', 'locker'])
  type: string;

  @IsString()
  @IsNotEmpty()
  alias: string;

  @IsNotEmpty()
  @Transform(({ value }) => {
    const num = Number(value);
    return isNaN(num) ? value : num;
  })
  @IsNumber()
  buildNo: number;

  @IsNotEmpty()
  @Transform(({ value }) => {
    const num = Number(value);
    return isNaN(num) ? value : num;
  })
  @IsNumber()
  floorNo: number;

  @IsString()
  @IsNotEmpty()
  data: string;

  @IsString()
  @IsNotEmpty()
  lockSlotId: string;
}
