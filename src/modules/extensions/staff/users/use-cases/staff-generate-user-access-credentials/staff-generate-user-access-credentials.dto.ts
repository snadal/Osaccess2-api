import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class StaffGenerateUserAccessCredentialsDto {
  @ApiPropertyOptional({
    type: Number,
    description: 'User ID to generate access-credentials for',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  userId?: number;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Keycard Offline access-credential',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createKeycardOffline?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Keycard Online access-credential',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createKeycardOnline?: boolean = false;

  @ApiPropertyOptional({
    type: String,
    description:
      'Card UID for KEYCARD_ONLINE. Required when createKeycardOnline is true. Obtained from card reader (e.g. POST /card/uid).',
    example: '3C65D3C2',
  })
  @IsOptional()
  @IsString()
  keycardUid?: string;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Mobile Key access-credential',
    example: true,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createMobileKey?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Pin Code Online access-credential',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createPinCodeOnline?: boolean = false;

  /** @deprecated Use createPinCodeOnline */
  @ApiPropertyOptional({ type: Boolean, deprecated: true })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createPinCode?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Pin Code Offline access-credential',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createPinCodeOffline?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description:
      'When creating a keycard credential, soft-delete the previous active keycard credential on the user policy before creating the new one.',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidatePreviousAccessCredentials?: boolean = false;
}

export interface AccessCredentialResultResponse {
  success: boolean;
  accessCredentialId?: number;
  accessCredentialType?: string;
  error?: string;
}

export interface StaffGenerateUserAccessCredentialsResponseDto {
  accessPolicy: {
    id: number;
    extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM;
    createdAt: Date;
    ownerId: number;
    validFrom: Date;
    validTo: Date;
  };
  accessCredentials: AccessCredential[];
  accessCredentialResults: AccessCredentialResultResponse[];
}
