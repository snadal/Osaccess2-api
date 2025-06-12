import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  EMAIL_TEMPLATE_ENTITY_FIELDS_ENUM,
  EMAIL_TEMPLATE_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/enum.constant';
import { Type } from 'class-transformer';

export class GetEmailTemplateDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id: number;

  @IsOptional()
  @IsEnum(EMAIL_TEMPLATE_ENTITY_FIELDS_ENUM)
  fields?: EMAIL_TEMPLATE_ENTITY_FIELDS_ENUM[];

  @IsOptional()
  @IsEnum(EMAIL_TEMPLATE_ENTITY_INCLUDE_ENUM)
  include?: EMAIL_TEMPLATE_ENTITY_INCLUDE_ENUM[];
}
