import { NotFoundException } from '@nestjs/common';
import { resolveAccessCredentialEmailLanguage } from 'src/modules/core/access/access-credentials/shared/resolve-access-credential-email-language.util';
import {
  EMAIL_TEMPLATE_ACTION_ENUM,
  EMAIL_TEMPLATE_EXTENSION_ENUM,
} from 'src/modules/core/notifications/email-templates/entities/email-template.entity';
import { type PostEmailTemplateSendUseCase } from 'src/modules/core/notifications/email-templates/use-cases/post-email-template-send/post-email-template-send.use-case';
import { type SelectEmailTemplateAndSendUseCase } from 'src/modules/core/notifications/email-templates/use-cases/select-email-template-and-send/select-email-template-and-send.use-case';
import { getActiveSettings } from 'src/modules/core/organization/settings/shared/get-active-settings.util';
import { type GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { type PostSESSendEmailUseCase } from 'src/modules/integrations/aws/ses/post-ses-send-email/post-ses-send-email.use-case';
import { type RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { type ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

export interface SendStaffOsaccessAccountCredentialsParams {
  to: string;
  name: string;
  password: string;
  isPasswordReset?: boolean;
}

export interface SendStaffOsaccessAccountCredentialsDeps {
  selectEmailTemplateAndSendUseCase: SelectEmailTemplateAndSendUseCase;
  postEmailTemplateSendUseCase: PostEmailTemplateSendUseCase;
  postSESSendEmailUseCase: PostSESSendEmailUseCase;
  requestContext: RequestContextService;
  getSettingsUseCase: GetSettingsUseCase;
  logger?: ConsoleLoggerService;
}

export async function sendStaffOsaccessAccountCredentialsEmail(
  deps: SendStaffOsaccessAccountCredentialsDeps,
  params: SendStaffOsaccessAccountCredentialsParams,
): Promise<void> {
  const {
    selectEmailTemplateAndSendUseCase,
    postEmailTemplateSendUseCase,
    postSESSendEmailUseCase,
    requestContext,
    getSettingsUseCase,
    logger,
  } = deps;
  const { to, name, password, isPasswordReset = false } = params;

  try {
    const tenant = requestContext.tenant;
    const hotelName = tenant?.name ?? tenant?.subdomain ?? 'OSAccess';
    const activeSettings = await getActiveSettings(getSettingsUseCase);

    const emailLanguage = resolveAccessCredentialEmailLanguage(
      undefined,
      activeSettings?.preferredLanguage,
    );

    const { template } = await selectEmailTemplateAndSendUseCase.execute({
      extension: EMAIL_TEMPLATE_EXTENSION_ENUM.STAFF,
      action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_PROVISIONAL_LOGIN_CREDENTIALS,
      language: emailLanguage,
      params: {},
      to,
    });

    await postEmailTemplateSendUseCase.execute({
      id: template.id,
      to,
      content: {
        hotelName,
        roomNumber: '',
        reservationFrom: '',
        reservationTo: '',
        recipientEmail: to,
        passwordApp: password,
      },
    });

    logger?.info(
      'sendStaffOsaccessAccountCredentialsEmail',
      `${isPasswordReset ? 'Reset' : 'Welcome'} credentials email sent to ${to} using template ${template.reference ?? template.id}`,
    );
    return;
  } catch (error) {
    if (!(error instanceof NotFoundException)) {
      throw error;
    }
    logger?.warn(
      'sendStaffOsaccessAccountCredentialsEmail',
      `No SEND_PROVISIONAL_LOGIN_CREDENTIALS template found; falling back to plain email.`,
    );
  }

  await sendStaffOsaccessAccountCredentialsFallbackEmail(
    postSESSendEmailUseCase,
    { to, name, password, isPasswordReset },
  );
}

async function sendStaffOsaccessAccountCredentialsFallbackEmail(
  postSESSendEmailUseCase: PostSESSendEmailUseCase,
  params: SendStaffOsaccessAccountCredentialsParams,
): Promise<void> {
  const { to, name, password, isPasswordReset = false } = params;
  const displayName = name?.trim() || to;

  const subject = isPasswordReset
    ? 'OSAccess — Restablecimiento de contraseña'
    : 'OSAccess — Credenciales de tu cuenta';

  const intro = isPasswordReset
    ? 'Se ha generado una nueva contraseña para tu cuenta OSAccess.'
    : 'Se ha creado tu cuenta OSAccess. Utiliza las siguientes credenciales para iniciar sesión.';

  const content = `
    <p>Hola ${escapeHtml(displayName)},</p>
    <p>${intro}</p>
    <p><strong>Correo:</strong> ${escapeHtml(to)}<br/>
    <strong>Contraseña:</strong> ${escapeHtml(password)}</p>
    <p>Por seguridad, te recomendamos cambiar la contraseña después del primer acceso.</p>
    <p>— OSAccess</p>
  `.trim();

  await postSESSendEmailUseCase.execute({ to, subject, content });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
