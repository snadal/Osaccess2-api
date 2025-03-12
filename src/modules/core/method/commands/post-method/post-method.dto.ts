import { Transform } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsArray,
  IsNumber,
} from 'class-validator';
import { METHOD_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostMethodDto {
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  userCreatorId: number;

  @IsNotEmpty()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  userOwnerId: number;

  @IsNotEmpty()
  @IsString()
  @IsEnum(METHOD_ENTITY_TYPE_ENUM)
  type: METHOD_ENTITY_TYPE_ENUM;

  @IsNotEmpty()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  startAt: number;

  @IsNotEmpty()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  endAt: number;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  spaceIds?: number[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  subSpaceIds?: number[];
}
