import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsNumber,
} from 'class-validator';
import { PERMISSION_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

export class PostPermissionDto {
  @IsOptional()
  @IsNumber()
  userCreatorId: number;

  @IsNotEmpty()
  @IsNumber()
  userOwnerId: number;

  @IsNotEmpty()
  @IsString()
  @IsEnum(PERMISSION_ENTITY_TYPE_ENUM)
  type: PERMISSION_ENTITY_TYPE_ENUM;

  @IsNotEmpty()
  @IsString()
  startAt: string;

  @IsNotEmpty()
  @IsString()
  endAt: string;

  @IsOptional()
  @IsString()
  spaceList?: number[];

  @IsOptional()
  @IsString()
  subSpaceList?: number[];
}
