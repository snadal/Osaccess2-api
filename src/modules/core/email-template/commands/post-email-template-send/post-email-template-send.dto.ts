import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostEmailTemplateSendDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @IsArray()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEmail({}, { each: true })
  to: string[];

  @IsOptional()
  @IsArray()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEmail({}, { each: true })
  cc?: string[];

  @IsOptional()
  @IsArray()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEmail({}, { each: true })
  cco?: string[];

  @IsOptional()
  @IsObject()
  content?: Record<string, any>;
}
