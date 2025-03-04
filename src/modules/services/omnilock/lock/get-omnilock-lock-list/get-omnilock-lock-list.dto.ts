import { IsString, IsNotEmpty } from 'class-validator';

export class GetOmnilockLockListDto {
  @IsString()
  @IsNotEmpty()
  clientId: string;

  @IsString()
  @IsNotEmpty()
  token: string;
}
