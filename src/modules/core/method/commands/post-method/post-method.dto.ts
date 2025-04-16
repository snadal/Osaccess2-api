import {
  IsString,
  IsEnum,
  IsOptional,
  IsNumber,
  IsDate,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { METHOD_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

export class PostMethodDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  userCreatorId: number;

  @Type(() => Number)
  @IsNumber()
  userOwnerId: number;

  @IsString()
  @IsEnum(METHOD_ENTITY_TYPE_ENUM)
  type: METHOD_ENTITY_TYPE_ENUM;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToDate(value))
  @IsDate()
  validFrom: Date;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToDate(value))
  @IsDate()
  validTo: Date;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  spaceIds?: number[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  subSpaceIds?: number[];
}
