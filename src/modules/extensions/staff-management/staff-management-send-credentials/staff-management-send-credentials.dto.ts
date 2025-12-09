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
    description:
      'Create eKey method (at least one credential type is required)',
    example: true,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createEkey?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description:
      'Create Passcode method (at least one credential type is required)',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createPasscode?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description:
      'Create IC Card method (at least one credential type is required)',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createIcCard?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description:
      'Create Wallet method (at least one credential type is required)',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createWallet?: boolean = false;
}
