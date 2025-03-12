import { IsNumber, IsOptional, IsString } from 'class-validator';

// If no parameter is provided, the Omnilock manager obtains the credentials from the database.

export class PostOmnilockPasswordDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  // Number used to identify the lock.
  @IsString()
  ID: string;

  // The numerical code to be sent to the lock, which can only contain numbers.
  @IsString()
  password: string;

  // Password name.
  @IsOptional()
  @IsString()
  name?: string;

  @IsString()
  startDate: Date;

  @IsString()
  endDate: Date;

  // 1.Adding via bluetooth (default). 2.Adding via gateway.
  @IsOptional()
  @IsString()
  type?: string;

  // Code to identify the passcode, this code is used to identify the pass between services.
  @IsString()
  @IsOptional()
  reference?: string;
}
