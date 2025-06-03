import {
  IsEnum,
  IsOptional,
  IsNumber,
  IsDate,
  IsBoolean,
  IsEmail,
  IsString,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { METHOD_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiProperty } from '@nestjs/swagger';

export class PostMethodDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  userCreatorId: number; // Change to CreatedBy

  @ApiProperty({
    type: Number,
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  permissionId: number;

  @ApiProperty({
    enum: METHOD_ENTITY_TYPE_ENUM,
  })
  @IsEnum(METHOD_ENTITY_TYPE_ENUM)
  type: METHOD_ENTITY_TYPE_ENUM;

  @ApiProperty({
    type: String,
    example: 'test@test.com',
  })
  @IsOptional()
  @IsEmail()
  email: string;

  @ApiProperty({
    type: String,
    example: '+31612345678',
  })
  @IsOptional()
  @IsString()
  phoneNumber: string;

  // TODO: Implement this.
  /* @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validFrom: Date;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validTo: Date;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  blockIds?: number[];

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  spaceIds?: number[];

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  subSpaceIds?: number[]; */

  @ApiProperty({
    description:
      'The value of the method. If type Card, this is the card UID. If type Passcode, this is the passcode. Etc.',
    type: Number,
    example: 2905437911,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  value?: number;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidatePreviousMethods?: boolean;
}
