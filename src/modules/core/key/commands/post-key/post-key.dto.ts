import { Transform } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsEnum,
} from 'class-validator';
import { KEY_ENTITY_COMMAND_ENUM } from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostKeyDto {
  @IsNotEmpty()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  methodId: number;

  @IsNotEmpty()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  lockSlotId: number;

  @IsNotEmpty()
  @IsEnum(KEY_ENTITY_COMMAND_ENUM)
  command: KEY_ENTITY_COMMAND_ENUM;

  @IsOptional()
  @IsString()
  payload?: string;
}
