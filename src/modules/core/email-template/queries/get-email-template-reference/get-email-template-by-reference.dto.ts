import { IsOptional, IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GetEmailTemplateByReferenceDto {
  @IsOptional()
  @IsString()
  reference: string;
}
