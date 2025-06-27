import { IsNumber, IsOptional, IsBoolean, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class DeleteEmailTemplateDto {
  @ApiProperty({
    type: Number,
    example: 1,
    description: 'ID of the email template to delete',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id: number;

  @ApiProperty({
    type: Boolean,
    required: false,
    default: true,
    description:
      'Whether to cascade delete related entities (currently not applicable for email templates)',
  })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  cascade?: boolean = true;
}
