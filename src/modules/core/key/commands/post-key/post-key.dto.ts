import { IsString, IsOptional, IsNumber, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { KEY_ENTITY_COMMAND_ENUM } from 'src/lib/constants/enum.constant';

export class PostKeyDto {
  @Type(() => Number)
  @IsNumber()
  methodId: number;

  @Type(() => Number)
  @IsNumber()
  lockSlotId: number;

  @IsEnum(KEY_ENTITY_COMMAND_ENUM)
  command: KEY_ENTITY_COMMAND_ENUM;

  @IsOptional()
  @IsString()
  payload?: string;
}
