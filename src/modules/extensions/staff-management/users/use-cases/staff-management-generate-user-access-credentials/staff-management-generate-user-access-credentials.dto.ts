import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class StaffManagementGenerateUserAccessCredentialsDto {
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
    description: 'Create AccessKeycard Data On Card access-credential',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createAccessKeycardDataOnCard?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create AccessKeycard Data On Lock access-credential',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createAccessKeycardDataOnLock?: boolean = false;

  @ApiPropertyOptional({
    type: String,
    description:
      'Card UID for ACCESS_KEYCARD_DATA_ON_LOCK. Required when createAccessKeycardDataOnLock is true. Obtained from card reader (e.g. POST /card/uid).',
    example: '3C65D3C2',
  })
  @IsOptional()
  @IsString()
  keycardUid?: string;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Mobile AccessKey access-credential',
    example: true,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createMobileAccessKey?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Pin Code access-credential',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createPinCode?: boolean = false;
}

export interface AccessCredentialResultResponse {
  success: boolean;
  accessCredentialId?: number;
  accessCredentialType?: string;
  error?: string;
}

export interface StaffManagementGenerateUserAccessCredentialsResponseDto {
  accessPolicy: {
    id: number;
    extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;
    createdAt: Date;
    ownerId: number;
    validFrom: Date;
    validTo: Date;
  };
  accessCredentials: Array<{
    id: number;
    extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;
    type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM;
    createdAt: Date;
  }>;
  accessCredentialResults: AccessCredentialResultResponse[];
}
