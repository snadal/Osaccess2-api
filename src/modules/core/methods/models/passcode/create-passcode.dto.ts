import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreatePasscodeDto {
  @ApiPropertyOptional({
    type: Number,
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  methodId: number;

  @ApiPropertyOptional({
    type: String,
    example: '1234',
  })
  @IsOptional()
  @IsString()
  value?: string;
}

