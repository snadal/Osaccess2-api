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
import { ApiProperty } from '@nestjs/swagger';

export class PostEmailTemplateSendDto {
  @ApiProperty({
    description: 'Email template ID',
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiProperty({
    description: 'Recipient email address',
  })
  @IsString()
  to: string;

  @ApiProperty({
    description: 'CC recipients',
    required: false,
  })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEmail({}, { each: true })
  cc?: string[];

  @ApiProperty({
    description: 'BCC recipients',
    required: false,
  })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEmail({}, { each: true })
  cco?: string[];

  @ApiProperty({
    description: 'Template variables (supports camelCase and snake_case)',
    required: false,
  })
  @IsOptional()
  @IsObject()
  content?: Record<string, any>;
}
