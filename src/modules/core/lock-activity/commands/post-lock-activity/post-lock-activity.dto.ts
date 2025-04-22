import { Transform, Type } from 'class-transformer';
import { IsDate, IsNumber, IsOptional, IsString } from 'class-validator';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostLockActivityDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  lockId: number;   //externalId es lo que es el realidad de lock.

  @IsOptional()
  @Transform(({ value }) => CTU.transformToDate(value))
  @IsDate()
  serverDate: number;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToDate(value))
  @IsDate()
  lockDate: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  recordType: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  success: number;

  @IsOptional()
  @IsString()
  keyboardPwd: string;

  @IsOptional()
  @IsString()
  username: string;
}
