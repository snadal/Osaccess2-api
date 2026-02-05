import { Transform } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';

// If no parameter is provided, the Omnilock manager obtains the credentials from the database.

export class GetOmnilockPasswordDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  // Number used to identify the lock.
  @IsString()
  @Transform(({ value }) => String(value))
  ID: string;

  // 1.Adding via bluetooth (default). 2.Adding via gateway.
  @IsOptional()
  @IsString()
  type?: string;

  // Password name.
  @Transform(({ value }) => String(value))
  @IsString()
  name?: string;

  @IsString()
  @Transform(({ value }) => String(value))
  startDate: string;

  @IsString()
  @Transform(({ value }) => String(value))
  endDate: string;

  // Code to identify the passcode, this code is used to identify the pass between services.
  @IsString()
  @IsOptional()
  reference?: string;
}

export interface OmnilockGetPasswordResponseDto {
  // Success response
  data?: {
    errcode?: number; // 0 on success
    errmsg?: string;
    description?: string;
  };
}
