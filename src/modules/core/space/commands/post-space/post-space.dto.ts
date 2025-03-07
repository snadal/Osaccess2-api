import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsNumber,
  IsString,
} from 'class-validator';
import { SPACE_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostSpaceDto {
  /** Zone ID (must be a number) */
  @IsNotEmpty()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  zoneId: number;

  /** Floor ID (must be a number) */
  @IsNotEmpty()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  floorId: number;

  /** Space type  */
  @IsNotEmpty()
  @IsEnum(SPACE_ENTITY_TYPE_ENUM)
  type: SPACE_ENTITY_TYPE_ENUM;

  /** Name of the space */
  @IsNotEmpty()
  @IsString()
  name: string;

  /** Optional space description */
  @IsOptional()
  @IsString()
  description?: string;
}
