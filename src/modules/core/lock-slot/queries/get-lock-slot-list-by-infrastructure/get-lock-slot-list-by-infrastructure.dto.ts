import { Transform } from 'class-transformer';
import { IsArray, IsNumber, IsOptional } from 'class-validator';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetLockSlotListByInfrastructureDto {
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  zoneIds?: number[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  floorIds?: number[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  spaceIds?: number[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  subSpaceIds?: number[];
}
