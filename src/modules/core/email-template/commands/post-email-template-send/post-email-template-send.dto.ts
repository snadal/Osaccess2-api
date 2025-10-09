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

  @IsString()
  to: string;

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
  @Transform(({ value }) => {
    if (!value || typeof value !== 'object') return value;
    
    // Convert snake_case to camelCase
    const camelCaseContent: Record<string, any> = {};
    for (const [key, val] of Object.entries(value)) {
      const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      camelCaseContent[camelKey] = val;
    }
    
    return camelCaseContent;
  })
  content?: Record<string, any>;
}
