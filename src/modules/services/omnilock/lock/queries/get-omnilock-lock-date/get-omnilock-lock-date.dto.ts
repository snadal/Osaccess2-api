import { IsOptional, IsString } from "class-validator";

export class GetOmnilockLockDateDto {

  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsOptional()
  @IsString()
  ID?: string;


  
}