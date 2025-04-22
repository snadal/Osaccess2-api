import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class CommonGetExtendDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;
}
