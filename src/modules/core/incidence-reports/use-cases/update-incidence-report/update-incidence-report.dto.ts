import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateIncidenceReportDto {
  @ApiProperty({ type: Number, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  traceId?: string;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  message?: string;
}
