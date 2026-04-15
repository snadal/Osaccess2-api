import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';

export class DeleteAccessPolicyDto {
  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional() // Optional for url path parameters
  @Type(() => Number)
  @IsNumber()
  id?: number;
}
