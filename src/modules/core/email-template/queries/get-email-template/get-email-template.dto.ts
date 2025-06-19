import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { EMAIL_TEMPLATE_ENTITY_FIELDS_ENUM } from 'src/lib/constants/enum.constant';
import { Type } from 'class-transformer';

export class GetEmailTemplateDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @IsOptional()
  @IsString()
  reference?: string;

  @IsOptional()
  @IsEnum(EMAIL_TEMPLATE_ENTITY_FIELDS_ENUM)
  fields?: EMAIL_TEMPLATE_ENTITY_FIELDS_ENUM[];
}
