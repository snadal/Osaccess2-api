import { LANG_ENUM } from 'src/lib/constants/entity-enum.constant';
import { TENANT_ENTITY_LANG_ENUM } from 'src/modules/core/organization/tenant/entities/tenant.entity';

const TENANT_LANG_TO_TEMPLATE_LANG: Record<TENANT_ENTITY_LANG_ENUM, LANG_ENUM> =
  {
    [TENANT_ENTITY_LANG_ENUM.ENGLISH]: LANG_ENUM.ENGLISH,
    [TENANT_ENTITY_LANG_ENUM.SPANISH]: LANG_ENUM.SPANISH,
    [TENANT_ENTITY_LANG_ENUM.ITALIAN]: LANG_ENUM.ITALIAN,
    [TENANT_ENTITY_LANG_ENUM.FRENCH]: LANG_ENUM.FRENCH,
    [TENANT_ENTITY_LANG_ENUM.GERMAN]: LANG_ENUM.GERMAN,
  };

/**
 * Resolves the email template language for access-credential notifications.
 *
 * - Hotel check-in: explicit `emailLanguage` from the UI (defaults to settings language).
 * - Staff generate and similar flows: settings `preferredLanguage` when no explicit value.
 * - Last resort when nothing is configured: English.
 *
 * Template lookup then tries this language first; if no active template exists,
 * SelectEmailTemplateAndSendUseCase falls back to English.
 *
 * Not persisted on AccessCredential — only used during the request / send flow.
 */
export function resolveAccessCredentialEmailLanguage(
  explicitLanguage?: LANG_ENUM | string | null,
  settingsPreferredLanguage?: TENANT_ENTITY_LANG_ENUM | string | null,
): LANG_ENUM {
  if (
    explicitLanguage &&
    Object.values(LANG_ENUM).includes(explicitLanguage as LANG_ENUM)
  ) {
    return explicitLanguage as LANG_ENUM;
  }

  if (
    settingsPreferredLanguage &&
    settingsPreferredLanguage in TENANT_LANG_TO_TEMPLATE_LANG
  ) {
    return TENANT_LANG_TO_TEMPLATE_LANG[
      settingsPreferredLanguage as TENANT_ENTITY_LANG_ENUM
    ];
  }

  return LANG_ENUM.ENGLISH;
}
