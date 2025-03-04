import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class PostLockSlotDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsNotEmpty()
  subSpaceId: string;
}
