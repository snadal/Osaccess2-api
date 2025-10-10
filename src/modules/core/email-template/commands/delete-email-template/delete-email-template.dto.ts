import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';

export class DeleteEmailTemplateDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;
}
