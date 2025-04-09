import { IsString, IsOptional, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class PostLockSlotDto {
  @Type(() => Number)
  @IsNumber()
  subSpaceId: number;

  @IsOptional()
  @IsString()
  name?: string;
}
