import { IsString, IsEnum, IsOptional, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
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

  @IsString()
  startAt: string;

  @IsString()
  endAt: string;

  @IsOptional()
  @IsString()
  spaceList?: number[];

  @IsOptional()
  @IsString()
  subSpaceList?: number[];
}
