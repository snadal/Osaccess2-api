import { IsEnum, IsObject, IsOptional, IsString } from 'class-validator';

export enum OmnilockHttpMethodEnum {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
}

export class OmnilockHttpClientDto<TBody = any> {
  @IsEnum(OmnilockHttpMethodEnum)
  method: OmnilockHttpMethodEnum;

  @IsString()
  pathUrl: string;

  @IsOptional()
  @IsObject()
  queryParams?: Record<string, string | number | boolean>;

  @IsOptional()
  @IsObject()
  body?: TBody;

  @IsOptional()
  @IsObject()
  headers?: Record<string, string>;

  @IsOptional()
  @IsString()
  omnilockClientId?: string;

  @IsOptional()
  @IsString()
  accessToken?: string;
}

export interface OmnilockHttpClientResponseDto {
  errcode?: number;
  errmsg?: string;
  description?: string;
  error?: {
    statusCode?: number;
    message?: string;
    name?: string;
    code?: string;
  };
}
