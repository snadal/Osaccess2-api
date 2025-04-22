import {
  IsString,
  IsEnum,
  IsOptional,
  IsNumber,
  IsDate,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { PERMISSION_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

export class PostPermissionDto {
  // It comes from the token.
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  userCreatorId: number;

  @IsNumber()
  userOwnerId: number;

  @IsEnum(PERMISSION_ENTITY_TYPE_ENUM)
  type: PERMISSION_ENTITY_TYPE_ENUM;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToDate(value))
  @IsDate()
  validFrom: Date;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToDate(value))
  @IsDate()
  validTo: Date;

  @IsOptional()
  @IsString()
  blockIds?: number[];

  @IsOptional()
  @IsString()
  spaceIds?: number[];

  @IsOptional()
  @IsString()
  subSpaceIds?: number[];
}
