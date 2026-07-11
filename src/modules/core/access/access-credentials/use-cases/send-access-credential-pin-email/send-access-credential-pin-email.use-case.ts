import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { PostEmailTemplateSendUseCase } from 'src/modules/core/notifications/email-templates/use-cases/post-email-template-send/post-email-template-send.use-case';
import { SelectEmailTemplateAndSendUseCase } from 'src/modules/core/notifications/email-templates/use-cases/select-email-template-and-send/select-email-template-and-send.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { ListSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/list-settings/list-settings.use-case';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { AccessCredential } from '../../entities/access-credential.entity';
import {
  accessCredentialHasResolvablePin,
  buildPasscodesForEmail,
  getPinEmailTemplateConfig,
  pickPinValueForEmail,
  resolvePinEmailRecipient,
} from '../../shared/access-credential-pin-email.util';

export interface SendAccessCredentialPinEmailDto {
  accessCredential: AccessCredential;
  accessPolicy: AccessPolicy;
  keys: AccessKey[];
  email?: string | null;
}

@Injectable({ scope: Scope.REQUEST })
export class SendAccessCredentialPinEmailUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly logger: ConsoleLoggerService,
    private readonly listSettingsUseCase: ListSettingsUseCase,
    private readonly selectEmailTemplateAndSendUseCase: SelectEmailTemplateAndSendUseCase,
    private readonly postEmailTemplateSendUseCase: PostEmailTemplateSendUseCase,
  ) {}

  async execute(
    sendAccessCredentialPinEmailDto: SendAccessCredentialPinEmailDto,
  ): Promise<void> {
    const { accessCredential, accessPolicy, keys, email } =
      sendAccessCredentialPinEmailDto;

    if (!accessCredentialHasResolvablePin(accessCredential, keys)) {
      return;
    }

    const ownerExtension = accessPolicy.owner?.extension;
    if (!ownerExtension) {
      return;
    }

    const isStaff =
      ownerExtension === SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF;
    const isHotel =
      ownerExtension === SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL;

    const emailToSend = resolvePinEmailRecipient(
      accessCredential.type,
      email,
      accessPolicy,
      isStaff,
      isHotel,
    );

    if (!emailToSend) {
      return;
    }

    const emailTemplateConfig = getPinEmailTemplateConfig(
      accessCredential.type,
      isStaff,
      isHotel,
    );

    if (!emailTemplateConfig) {
      return;
    }

    try {
      const tenant = this.requestContext.tenant;
      const hotelName = tenant?.name ?? tenant?.subdomain ?? 'Hotel';

      const firstSpace = accessPolicy.spaces?.[0];
      const spaceCode = firstSpace?.code;
      const spaceDescription = firstSpace?.description;

      const roomNumberParts: string[] = [];
      if (spaceCode !== null && spaceCode !== undefined) {
        roomNumberParts.push(String(spaceCode));
      }
      if (spaceDescription) {
        roomNumberParts.push(spaceDescription);
      }
      const roomNumber =
        roomNumberParts.length > 0 ? roomNumberParts.join(' ') : '';

      const locator = [tenant?.address, tenant?.city, tenant?.zipCode]
        .filter(Boolean)
        .join(', ');

      let appUrlIos = '';
      let appUrlAndroid = '';
      try {
        const extSettings = (
          await this.listSettingsUseCase.execute({ limit: 1 })
        ).data?.[0];
        appUrlIos = extSettings?.ekeyAccessCredentialMovileAppIOSURL ?? '';
        appUrlAndroid =
          extSettings?.ekeyAccessCredentialMovileAppAndroidURL ?? '';
      } catch {
        // Extension settings optional
      }

      const { extension, action } = emailTemplateConfig;

      const { template } = await this.selectEmailTemplateAndSendUseCase.execute(
        {
          extension,
          action,
          params: {},
          to: emailToSend,
        },
      );

      if (!template.language) {
        throw new BadRequestException(
          `Template ${template.id} does not have a language defined`,
        );
      }

      const formatReservationDate = (d?: Date | null): string =>
        d
          ? new Date(d).toLocaleDateString(template.language, {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })
          : '';

      const passwordAppValue = pickPinValueForEmail(keys);
      const passcodes = buildPasscodesForEmail(keys);

      if (!passwordAppValue || passcodes.length === 0) {
        throw new UnprocessableEntityException(
          'No PIN value available to send by email.',
        );
      }

      const emailParams = {
        hotelName,
        passwordApp: passwordAppValue,
        passcodes,
        recipientEmail: emailToSend,
        roomNumber,
        reservationFrom: formatReservationDate(accessPolicy.validFrom),
        reservationTo: formatReservationDate(accessPolicy.validTo),
        locator: locator || undefined,
        appUrlIos,
        appUrlAndroid,
      };

      await this.postEmailTemplateSendUseCase.execute({
        id: template.id,
        to: emailToSend,
        content: emailParams,
      });

      this.logger.info(
        'SendAccessCredentialPinEmailUseCase',
        `Email sent to ${emailToSend} for access-credential ${accessCredential.id} using template ${template.id}`,
      );
    } catch (error) {
      this.logger.error(
        'SendAccessCredentialPinEmailUseCase',
        `Failed to send email: ${error instanceof Error ? error.message : String(error)}`,
        error instanceof Error ? error.stack : undefined,
      );
    }
  }
}
