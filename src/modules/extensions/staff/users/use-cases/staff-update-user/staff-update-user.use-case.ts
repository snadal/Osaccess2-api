import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { UpdateUserDto } from 'src/modules/core/iam/users/use-cases/update-user/update-user.dto';
import { UpdateUserUseCase } from 'src/modules/core/iam/users/use-cases/update-user/update-user.use-case';
import { PostEmailTemplateSendUseCase } from 'src/modules/core/notifications/email-templates/use-cases/post-email-template-send/post-email-template-send.use-case';
import { SelectEmailTemplateAndSendUseCase } from 'src/modules/core/notifications/email-templates/use-cases/select-email-template-and-send/select-email-template-and-send.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { PostSESSendEmailUseCase } from 'src/modules/integrations/aws/ses/post-ses-send-email/post-ses-send-email.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { EnsureStaffUserAccessPolicyService } from '../../shared/ensure-staff-user-access-policy.service';
import { sendStaffOsaccessAccountCredentialsEmail } from '../../utils/send-staff-osaccess-account-credentials-email.util';
import { StaffUpdateUserDto } from './staff-update-user.dto';

/** Validated request body plus route `id` (`id` is not accepted in JSON). */
export type StaffUpdateUserCommand = StaffUpdateUserDto & { id: number };

@Injectable({ scope: Scope.REQUEST })
export class StaffUpdateUserUseCase {
  constructor(
    private readonly getUserUseCase: GetUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly requestContext: RequestContextService,
    private readonly selectEmailTemplateAndSendUseCase: SelectEmailTemplateAndSendUseCase,
    private readonly postEmailTemplateSendUseCase: PostEmailTemplateSendUseCase,
    private readonly postSESSendEmailUseCase: PostSESSendEmailUseCase,
    private readonly getSettingsUseCase: GetSettingsUseCase,
    private readonly logger: ConsoleLoggerService,
    private readonly ensureStaffUserAccessPolicyService: EnsureStaffUserAccessPolicyService,
  ) {}

  async execute(
    dto: StaffUpdateUserCommand,
  ): Promise<CommonSingleResponseDto<User>> {
    const { id, password: plainPassword } = dto;
    if (!id) {
      throw new BadRequestException('User id is required');
    }

    const userResponse = await this.getUserUseCase.execute({ id });
    const user = userResponse.data;

    if (user.extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF) {
      throw new UnprocessableEntityException(
        'User does not belong to Staff extension.',
      );
    }

    const trimmedPassword = plainPassword?.trim();
    if (trimmedPassword) {
      const currentUserId = this.requestContext.currentUser?.id;
      if (currentUserId !== id) {
        throw new ForbiddenException(
          'Only the account owner can set their OSAccess password from this form.',
        );
      }

      const hasOSAccess =
        dto.hasOSAccessAccount ?? user.hasOSAccessAccount ?? false;
      if (!hasOSAccess) {
        throw new BadRequestException(
          'OSAccess account must be enabled to set a password.',
        );
      }

      const email = (dto.email ?? user.email)?.trim();
      if (!email) {
        throw new BadRequestException(
          'Email is required to send OSAccess account credentials.',
        );
      }
    }

    const { password: _password, ...rest } = dto;
    const updateFields = { ...rest } as UpdateUserDto;
    delete (updateFields as { extension?: unknown }).extension;

    const updateResponse = await this.updateUserUseCase.execute(updateFields);

    if (!trimmedPassword) {
      return this.attachEnsuredAccessPolicy(updateResponse.data);
    }

    const email = (dto.email ?? user.email).trim();
    const displayName = (dto.name ?? user.name ?? email).trim();
    const hashedPassword = await bcrypt.hash(trimmedPassword, 10);

    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    await RepositoryUtils.update({
      repository: userRepository,
      criteria: id,
      partialEntity: { password: hashedPassword },
      operation: 'updating',
      logger: this.logger,
    });

    try {
      await sendStaffOsaccessAccountCredentialsEmail(
        {
          selectEmailTemplateAndSendUseCase:
            this.selectEmailTemplateAndSendUseCase,
          postEmailTemplateSendUseCase: this.postEmailTemplateSendUseCase,
          postSESSendEmailUseCase: this.postSESSendEmailUseCase,
          requestContext: this.requestContext,
          getSettingsUseCase: this.getSettingsUseCase,
          logger: this.logger,
        },
        {
          to: email,
          name: displayName,
          password: trimmedPassword,
          isPasswordReset: false,
        },
      );
    } catch (error) {
      this.logger.error(
        'StaffUpdateUserUseCase',
        `Password updated but credentials email failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      throw new BadRequestException(
        'Password was updated but the credentials email could not be sent.',
      );
    }

    return this.attachEnsuredAccessPolicy(updateResponse.data);
  }

  private async attachEnsuredAccessPolicy(
    user: User,
  ): Promise<CommonSingleResponseDto<User>> {
    const accessPolicy =
      await this.ensureStaffUserAccessPolicyService.ensureForUser(user);

    return {
      data: {
        ...user,
        ownedAccessPolicies: [accessPolicy],
      },
    };
  }
}
