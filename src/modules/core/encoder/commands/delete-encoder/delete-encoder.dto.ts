import { Transform } from 'class-transformer';
import { IsNumber } from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class DeleteEncoderDto {
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  id: number;
}
