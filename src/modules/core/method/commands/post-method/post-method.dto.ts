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

  @IsString()
  @IsNotEmpty()
  @IsEnum(METHOD_ENTITY_TYPE_ENUM)
  type: METHOD_ENTITY_TYPE_ENUM;

  @IsString()
  @IsNotEmpty()
  startAt: string;

  @IsNotEmpty()
  @Transform(({ value }) => CTU.transformToDate(value))
  @IsString()
  endAt: string;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  spaceList?: number[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  subSpaceList?: number[];
}
