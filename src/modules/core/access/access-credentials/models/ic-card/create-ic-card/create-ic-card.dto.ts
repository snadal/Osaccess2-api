import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber } from 'class-validator';

export class CreateIcCardDto {
  @ApiPropertyOptional({
    type: Number,
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  accessCredentialId: number;
}
