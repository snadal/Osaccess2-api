import { LANG_ENUM } from 'src/lib/constants/entity-enum.constant';
import { resolveAccessCredentialEmailLanguage } from 'src/modules/core/access/access-credentials/shared/resolve-access-credential-email-language.util';
import { TENANT_ENTITY_LANG_ENUM } from 'src/modules/core/organization/tenant/entities/tenant.entity';

describe('resolveAccessCredentialEmailLanguage', () => {
  it('prefers explicit language over tenant preferred language', () => {
    expect(
      resolveAccessCredentialEmailLanguage(
        LANG_ENUM.FRENCH,
        TENANT_ENTITY_LANG_ENUM.SPANISH,
      ),
    ).toBe(LANG_ENUM.FRENCH);
  });

  it('falls back to tenant preferred language when explicit language is missing', () => {
    expect(
      resolveAccessCredentialEmailLanguage(
        undefined,
        TENANT_ENTITY_LANG_ENUM.SPANISH,
      ),
    ).toBe(LANG_ENUM.SPANISH);
  });

  it('falls back to English when no language is available', () => {
    expect(resolveAccessCredentialEmailLanguage(undefined, undefined)).toBe(
      LANG_ENUM.ENGLISH,
    );
  });
});
