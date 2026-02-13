import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class StaffManagementSendCredentialsDto {
  @ApiProperty({
    type: Number,
    description: 'Staff Member (User) ID',
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  staffMemberId: number;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Keycard Data On Card method',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createKeycardDataOnCard?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Keycard Data On Lock method',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createKeycardDataOnLock?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Mobile Key method',
    example: true,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createMobileKey?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Pin Code method',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createPinCode?: boolean = false;
}
