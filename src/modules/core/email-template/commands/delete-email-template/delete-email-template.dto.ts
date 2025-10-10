import { IsNumber, IsOptional, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class DeleteEmailTemplateDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;
}
