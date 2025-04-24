import { Transform, Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Min, IsUUID } from 'class-validator';
import { CommonPaginationDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetLockSlotListDto extends CommonPaginationDto {
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @IsOptional()
  @IsUUID()
  lockIds?: string;

  @IsOptional()
  @IsUUID()
  subSpaceId?: string;

  @IsOptional()
  @IsString()
  name?: string;
}
