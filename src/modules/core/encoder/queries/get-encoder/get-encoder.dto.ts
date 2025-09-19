import { Transform } from 'class-transformer';
import { IsNumber, IsOptional, IsArray } from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetEncoderDto {
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  id: number;

  @IsOptional()
  @IsArray()
  fields?: string[];
}
