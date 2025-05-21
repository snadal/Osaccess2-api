import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { CommonPaginationDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { Transform } from 'class-transformer';

export class GetUserListDto extends CommonPaginationDto {
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @IsOptional()
  @IsString()
  role?: string;

  @IsOptional()
  @IsString()
  fields?: string;

  @IsOptional()
  @IsEnum(['true', 'false'])
  avoidNull?: 'true' | 'false';

  @IsOptional()
  @IsString()
  include?: string;
}
