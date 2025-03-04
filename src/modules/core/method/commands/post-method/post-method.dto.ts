import { IsString, IsNotEmpty, IsEnum, IsOptional } from 'class-validator';
import { METHOD_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

export class PostMethodDto {
  @IsString()
  @IsOptional()
  userCreatorId: string;

  @IsString()
  @IsNotEmpty()
  userOwnerId: string;

  @IsString()
  @IsNotEmpty()
  @IsEnum(METHOD_ENTITY_TYPE_ENUM)
  type: METHOD_ENTITY_TYPE_ENUM;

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
