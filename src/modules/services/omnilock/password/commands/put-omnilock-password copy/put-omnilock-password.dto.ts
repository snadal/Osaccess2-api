import { Transform } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';

// If no parameter is provided, the Omnilock manager obtains the credentials from the database.

export class PutOmnilockPasswordDto {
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

  // Number used to identify the lock.
  @IsString()
  @Transform(({ value }) => String(value))
  passID: string;

  // Number used to identify the lock.
  @IsString()
  @Transform(({ value }) => String(value))
  password: string;

  @IsString()
  @Transform(({ value }) => String(value))
  startDate: string;

  @IsString()
  @Transform(({ value }) => String(value))
  endDate: string;

  // 1.Adding via bluetooth (default). 2.Adding via gateway.
  @IsOptional()
  @IsString()
  type?: string;

  // Code to identify the passcode, this code is used to identify the pass between services.
  @IsString()
  @IsOptional()
  reference?: string;
}
