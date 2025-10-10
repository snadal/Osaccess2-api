import { IsNumber, IsOptional, IsString } from 'class-validator';

export class PostHttpLogDto {
  @IsOptional()
  @IsString()
  requestId?: string;

  @IsOptional()
  @IsString()
  direction?: 'incoming' | 'outgoing';

  @IsOptional()
  @IsString()
  source?: string;

  @IsOptional()
  @IsString()
  userId?: string;

  @IsOptional()
  @IsString()
  userRole?: string;

  @IsOptional()
  @IsString()
  userName?: string;

  @IsOptional()
  @IsString()
  userEmail?: string;

  @IsString()
  method?: string;

  @IsString()
  url?: string;

  @IsNumber()
  statusCode?: number;

  @IsOptional()
  @IsString()
  message?: string;

  @IsOptional()
  @IsString()
  exception?: string;

  @IsOptional()
  headers?: any;

  @IsOptional()
  params?: any;

  @IsOptional()
  query?: any;

  @IsOptional()
  body?: any;

  @IsString()
  ip?: string;

  @IsOptional()
  @IsString()
  response?: string;

  @IsOptional()
  @IsString()
  responseTime?: string;
}
