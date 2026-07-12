import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { PostEmailTemplateSendUseCase } from 'src/modules/core/notifications/email-templates/use-cases/post-email-template-send/post-email-template-send.use-case';
import { SelectEmailTemplateAndSendUseCase } from 'src/modules/core/notifications/email-templates/use-cases/select-email-template-and-send/select-email-template-and-send.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { PostSESSendEmailUseCase } from 'src/modules/integrations/aws/ses/post-ses-send-email/post-ses-send-email.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { generateRandomPassword } from 'src/shared/common/utils/generate-random-password.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { sendStaffOsaccessAccountCredentialsEmail } from '../../utils/send-staff-osaccess-account-credentials-email.util';

@Injectable({ scope: Scope.REQUEST })
export class StaffSendUserAccountCredentialsUseCase {
  constructor(
    private readonly getUserUseCase: GetUserUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly requestContext: RequestContextService,
    private readonly selectEmailTemplateAndSendUseCase: SelectEmailTemplateAndSendUseCase,
    private readonly postEmailTemplateSendUseCase: PostEmailTemplateSendUseCase,
    private readonly postSESSendEmailUseCase: PostSESSendEmailUseCase,
    private readonly getSettingsUseCase: GetSettingsUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(id: number): Promise<CommonSingleResponseDto<User>> {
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

    if (!user.hasOSAccessAccount) {
      throw new BadRequestException(
        'User does not have an OSAccess account enabled.',
      );
    }

    if (!user.email?.trim()) {
      throw new BadRequestException(
        'Email is required to send OSAccess account credentials.',
      );
    }

    const plainPassword = generateRandomPassword();
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    await RepositoryUtils.update({
      repository: userRepository,
      criteria: user.id,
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
          to: user.email.trim(),
          name: user.name ?? user.email,
          password: plainPassword,
          isPasswordReset: true,
        },
      );
    } catch (error) {
      this.logger.error(
        'StaffSendUserAccountCredentialsUseCase',
        `Failed to send credentials email: ${error instanceof Error ? error.message : String(error)}`,
      );
      throw new BadRequestException(
        'Password was updated but the credentials email could not be sent.',
      );
    }

    const updatedUserResponse = await this.getUserUseCase.execute({ id });
    return { data: updatedUserResponse.data };
  }
}
