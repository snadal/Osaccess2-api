import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class PrepareHotelAccessCredentialDto {
  @ApiProperty({ type: Number })
  @Type(() => Number)
  @IsNumber()
  accessPolicyId: number;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  keycardUid?: string;
}
