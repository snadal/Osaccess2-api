import { Type, Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsNumber, IsDate } from 'class-validator';

export class CommonGetListExtendDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit?: number;

  @IsOptional()
  @IsEnum(['createdAt', 'updatedAt', 'status'])
  sort?: 'createdAt' | 'updatedAt' | 'status';

  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC';

  @IsOptional()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  @IsDate({ message: 'startDate must be a valid ISO date string' })
  startDate?: Date;

  @IsOptional()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  @IsDate({ message: 'endDate must be a valid ISO date string' })
  endDate?: Date;
}

