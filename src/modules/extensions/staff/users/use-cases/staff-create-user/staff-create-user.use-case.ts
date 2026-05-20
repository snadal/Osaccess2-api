import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { ACCESS_POLICY_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { CreateAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/create-access-policy/create-access-policy.use-case';
import { ACCESS_PROFILE_ENTITY_INCLUDE_ENUM } from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { GetAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/get-access-profile/get-access-profile.use-case';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { CreateUserUseCase } from 'src/modules/core/iam/users/use-cases/create-user/create-user.use-case';
import { PostEmailTemplateSendUseCase } from 'src/modules/core/notifications/email-templates/use-cases/post-email-template-send/post-email-template-send.use-case';
import { SelectEmailTemplateAndSendUseCase } from 'src/modules/core/notifications/email-templates/use-cases/select-email-template-and-send/select-email-template-and-send.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { PostSESSendEmailUseCase } from 'src/modules/integrations/aws/ses/post-ses-send-email/post-ses-send-email.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { generateRandomPassword } from 'src/shared/common/utils/generate-random-password.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { sendStaffOsaccessAccountCredentialsEmail } from '../../utils/send-staff-osaccess-account-credentials-email.util';
import { StaffCreateUserDto } from './staff-create-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffCreateUserUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly createAccessPolicyUseCase: CreateAccessPolicyUseCase,
    private readonly getAccessProfileUseCase: GetAccessProfileUseCase,
    private readonly selectEmailTemplateAndSendUseCase: SelectEmailTemplateAndSendUseCase,
    private readonly postEmailTemplateSendUseCase: PostEmailTemplateSendUseCase,
    private readonly postSESSendEmailUseCase: PostSESSendEmailUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    dto: StaffCreateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    if (!dto.name) {
      throw new BadRequestException('Name is required');
    }

    const hasOSAccessAccount = dto.hasOSAccessAccount ?? false;
    let generatedPassword: string | undefined;

    if (hasOSAccessAccount) {
      if (!dto.email?.trim()) {
        throw new BadRequestException(
          'Email is required when hasOSAccessAccount is true.',
        );
      }
      generatedPassword = generateRandomPassword();
    }

    const { password: _ignoredPassword, ...dtoWithoutPassword } = dto;

    // Create the user with staff extension
    const userResponse = await this.createUserUseCase.execute({
      ...dtoWithoutPassword,
      password: generatedPassword,
      hasOSAccessAccount,
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
    });

    const createdUser = userResponse.data;

    // Determine accessPolicy type based on whether user has a accessProfile with entities
    // ACCESS_PROFILE_BASED requires a accessProfile with buildings/floors/spaces/subSpaces
    // INDIVIDUAL allows empty entities (accessPolicy to be edited later)
    let accessPolicyType = ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL;

    if (createdUser.accessProfileId) {
      try {
        const accessProfileResponse =
          await this.getAccessProfileUseCase.execute({
            id: createdUser.accessProfileId,
            includeRelations: [
              ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.BUILDINGS,
              ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.FLOORS,
              ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.SPACES,
              ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.SUB_SPACES,
            ],
          });
        const accessProfile = accessProfileResponse.data;
        const hasEntities =
          (accessProfile.buildings && accessProfile.buildings.length > 0) ||
          (accessProfile.floors && accessProfile.floors.length > 0) ||
          (accessProfile.spaces && accessProfile.spaces.length > 0) ||
          (accessProfile.subSpaces && accessProfile.subSpaces.length > 0);

        if (hasEntities) {
          accessPolicyType =
            ACCESS_POLICY_ENTITY_TYPE_ENUM.ACCESS_PROFILE_BASED;
        }
      } catch {
        // AccessProfile lookup failed, use INDIVIDUAL
        accessPolicyType = ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL;
      }
    }

    // Calculate default dates (1 year validity)
    const validFrom = new Date();
    const validTo = new Date();
    validTo.setFullYear(validTo.getFullYear() + 1);

    // Get the user ID from request (the user creating this staff)
    const createdById = this.requestContext.currentUser?.id ?? createdUser.id;

    // Create accessPolicy for the staff
    // If ACCESS_PROFILE_BASED: uses entities from accessProfile (no entities needed in DTO)
    // If INDIVIDUAL: creates empty accessPolicy to be edited later
    const accessPolicyResponse = await this.createAccessPolicyUseCase.execute({
      ownerId: createdUser.id,
      createdById,
      type: accessPolicyType,
      validFrom,
      validTo,
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
    });

    createdUser.ownedAccessPolicies = [accessPolicyResponse.data];

    if (hasOSAccessAccount && generatedPassword && dto.email?.trim()) {
      try {
        await sendStaffOsaccessAccountCredentialsEmail(
          {
            selectEmailTemplateAndSendUseCase:
              this.selectEmailTemplateAndSendUseCase,
            postEmailTemplateSendUseCase: this.postEmailTemplateSendUseCase,
            postSESSendEmailUseCase: this.postSESSendEmailUseCase,
            requestContext: this.requestContext,
            logger: this.logger,
          },
          {
            to: dto.email.trim(),
            name: dto.name,
            password: generatedPassword,
            isPasswordReset: false,
          },
        );
      } catch (error) {
        this.logger.error(
          'StaffCreateUserUseCase',
          `User created but credentials email failed: ${error instanceof Error ? error.message : String(error)}`,
        );
        throw new BadRequestException(
          'User was created but the credentials email could not be sent.',
        );
      }
    }

    return { data: createdUser };
  }
}
