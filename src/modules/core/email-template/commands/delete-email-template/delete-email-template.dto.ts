import { IsNumber, IsOptional, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class DeleteEmailTemplateDto {
  @ApiProperty({
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id: number;
}
