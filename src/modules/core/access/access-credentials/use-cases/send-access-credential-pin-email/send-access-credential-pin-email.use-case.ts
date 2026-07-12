import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { LANG_ENUM } from 'src/lib/constants/entity-enum.constant';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import {
  SUB_SPACE_ENTITY_INCLUDE_ENUM,
  SubSpace,
} from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { ListSubSpacesUseCase } from 'src/modules/core/facilities/infrastructure/sub-spaces/use-cases/list-sub-spaces/list-sub-spaces.use-case';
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
  enrichPasscodesForEmail,
  formatPasscodesHtml,
  formatPasswordAppFromEnrichedPasscodes,
  getPinEmailTemplateConfig,
  type PasscodeLockSlotLookup,
  resolvePinEmailRecipient,
} from '../../shared/access-credential-pin-email.util';
import { resolveAccessCredentialEmailLanguage } from '../../shared/resolve-access-credential-email-language.util';

export interface SendAccessCredentialPinEmailDto {
  accessCredential: AccessCredential;
  accessPolicy: AccessPolicy;
  keys: AccessKey[];
  email?: string | null;
  emailLanguage?: LANG_ENUM | null;
}

@Injectable({ scope: Scope.REQUEST })
export class SendAccessCredentialPinEmailUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly logger: ConsoleLoggerService,
    private readonly listSettingsUseCase: ListSettingsUseCase,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly listSubSpacesUseCase: ListSubSpacesUseCase,
    private readonly selectEmailTemplateAndSendUseCase: SelectEmailTemplateAndSendUseCase,
    private readonly postEmailTemplateSendUseCase: PostEmailTemplateSendUseCase,
  ) {}

  async execute(
    sendAccessCredentialPinEmailDto: SendAccessCredentialPinEmailDto,
  ): Promise<void> {
    const { accessCredential, accessPolicy, keys, email, emailLanguage } =
      sendAccessCredentialPinEmailDto;

    const resolvedEmailLanguage = resolveAccessCredentialEmailLanguage(
      emailLanguage,
      this.requestContext.tenant?.preferredLanguage,
    );

    if (!accessCredentialHasResolvablePin(accessCredential, keys)) {
      this.logger.warn(
        'SendAccessCredentialPinEmailUseCase',
        `Skipping PIN email for access-credential ${accessCredential.id}: keys are not ready`,
      );
      return;
    }

    const ownerExtension = accessPolicy.owner?.extension;
    if (!ownerExtension) {
      this.logger.warn(
        'SendAccessCredentialPinEmailUseCase',
        `Skipping PIN email for access-credential ${accessCredential.id}: access-policy owner extension is missing`,
      );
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
    );

    if (!emailToSend) {
      this.logger.warn(
        'SendAccessCredentialPinEmailUseCase',
        `Skipping PIN email for access-credential ${accessCredential.id}: no recipient email (PIN emails require an email address; phone-only check-ins are not emailed yet)`,
      );
      return;
    }

    const emailTemplateConfig = getPinEmailTemplateConfig(
      accessCredential.type,
      isStaff,
      isHotel,
    );

    if (!emailTemplateConfig) {
      this.logger.warn(
        'SendAccessCredentialPinEmailUseCase',
        `Skipping PIN email for access-credential ${accessCredential.id}: no email template config for owner extension ${ownerExtension}`,
      );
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
          language: resolvedEmailLanguage,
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

      const rawPasscodes = buildPasscodesForEmail(keys, accessCredential.type);
      const passcodeLookup = await this.buildPasscodeLockSlotLookup(
        rawPasscodes.map(entry => entry.lockSlotId),
      );
      const enrichedPasscodes = enrichPasscodesForEmail(
        rawPasscodes,
        passcodeLookup,
      );

      const passwordAppValue = formatPasswordAppFromEnrichedPasscodes(
        enrichedPasscodes,
        template.language,
      );
      const passcodes = enrichedPasscodes;
      const passcodesHtml = formatPasscodesHtml(
        enrichedPasscodes,
        template.language,
      );

      if (!passwordAppValue || passcodes.length === 0) {
        throw new UnprocessableEntityException(
          'No PIN value available to send by email.',
        );
      }

      const emailParams = {
        hotelName,
        passwordApp: passwordAppValue,
        passcodes,
        passcodesHtml,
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

  private async buildPasscodeLockSlotLookup(
    lockSlotIds: number[],
  ): Promise<PasscodeLockSlotLookup> {
    const uniqueIds = [
      ...new Set(lockSlotIds.filter(id => Number.isFinite(id) && id > 0)),
    ];

    if (!uniqueIds.length) {
      return { lockSlotsById: new Map(), subSpacesById: new Map() };
    }

    const { data: lockSlots } = await this.listLockSlotsUseCase.execute({
      ids: uniqueIds,
      limit: -1,
    });

    const lockSlotsById = new Map(
      lockSlots.map(lockSlot => [lockSlot.id, lockSlot]),
    );

    const subSpaceIds = [
      ...new Set(
        lockSlots
          .map(lockSlot => lockSlot.subSpaceId ?? lockSlot.subSpace?.id)
          .filter((id): id is number => id !== null && id !== undefined),
      ),
    ];

    const subSpacesById = new Map<number, SubSpace>();

    if (subSpaceIds.length > 0) {
      const { data: subSpaces } = await this.listSubSpacesUseCase.execute({
        ids: subSpaceIds,
        includeRelations: [SUB_SPACE_ENTITY_INCLUDE_ENUM.SPACE],
        limit: -1,
      });

      for (const subSpace of subSpaces) {
        subSpacesById.set(subSpace.id, subSpace);
      }
    }

    return { lockSlotsById, subSpacesById };
  }
}
