import { Transform } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export class GetLockDto {
  @IsOptional()
  @IsNumber()
  id?: number;

  @IsOptional()
  @Transform(({ value }) => {
    const num = Number(value);
    return isNaN(num) ? value : num;
  })
  @IsNumber()
  externalId?: number;

  @IsString()
  @IsOptional()
  @IsEnum(['slim', 'smartpass', 'locker'])
  type?: string;

  @IsOptional()
  @IsString()
  alias?: string;

  @IsString()
  @IsOptional()
  fields?: string;

  @IsString()
  @IsOptional()
  include?: string;

  @IsString()
  @IsOptional()
  status?: string;
}
