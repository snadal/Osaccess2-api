import { IsString, IsNotEmpty, IsEnum, IsOptional } from 'class-validator';
import { PERMISSION_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

export class PostPermissionDto {
  @IsString()
  @IsOptional()
  userCreatorId: string;

  @IsString()
  @IsNotEmpty()
  userOwnerId: string;

  @IsString()
  @IsNotEmpty()
  @IsEnum(PERMISSION_ENTITY_TYPE_ENUM)
  type: PERMISSION_ENTITY_TYPE_ENUM;

  @IsString()
  @IsNotEmpty()
  startAt: string;

  @IsString()
  @IsNotEmpty()
  endAt: string;

  @IsString()
  @IsOptional()
  spaceList?: string;

  @IsString()
  @IsOptional()
  subSpaceList?: string;
}
