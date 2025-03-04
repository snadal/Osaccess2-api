import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class PostKeyDto {
  @IsString()
  @IsNotEmpty()
  methodId: string;

  @IsString()
  @IsNotEmpty()
  lockSlotId: string;

  @IsString()
  @IsNotEmpty()
  @IsIn(['add', 'update', 'delete'])
  command: 'add' | 'update' | 'delete';

  @IsString()
  @IsOptional()
  payload?: string;
}
