import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import {
  expandRights,
  getRightAction,
  isRightKey,
  OPERATOR_PRESET_RIGHTS,
  RIGHT_KEYS,
  RIGHTS_CATALOG_GROUPS,
} from 'src/modules/core/iam/rights/rights-catalog';

/** Keep in sync with osaccess2-web `rights-catalog.ts` (notifications.emailTemplates.*). */
const EMAIL_TEMPLATE_RIGHT_KEYS = [
  'notifications.emailTemplates.list',
  'notifications.emailTemplates.sync',
] as const;

const WEB_RIGHTS_CATALOG_PATH = resolve(
  __dirname,
  '../../../../../../osaccess2-web/src/modules/iam/domain/rights/rights-catalog.ts',
);

const USE_CASES_ROOT = resolve(__dirname, 'use-cases');

function emailTemplateKeysFromCatalogSource(source: string): string[] {
  const keys = new Set(
    [...source.matchAll(/'(notifications\.emailTemplates\.[^']+)'/g)].map(
      match => match[1],
    ),
  );
  return [...keys].sort();
}

function apiEmailTemplateKeys(): string[] {
  return RIGHT_KEYS.filter(key =>
    key.startsWith('notifications.emailTemplates.'),
  )
    .slice()
    .sort();
}

function readUseCaseController(...segments: string[]): string {
  return readFileSync(resolve(USE_CASES_ROOT, ...segments), 'utf8');
}

describe('notifications.emailTemplates rights (API catalog)', () => {
  it('defines list and sync only — no read action in catalog', () => {
    expect(apiEmailTemplateKeys()).toEqual([...EMAIL_TEMPLATE_RIGHT_KEYS]);

    for (const key of EMAIL_TEMPLATE_RIGHT_KEYS) {
      expect(isRightKey(key)).toBe(true);
      expect(getRightAction(key)).not.toBe('read');
    }

    expect(isRightKey('notifications.emailTemplates.read')).toBe(false);
  });

  it('exposes a notifications group in RIGHTS_CATALOG_GROUPS', () => {
    const group = RIGHTS_CATALOG_GROUPS.find(g => g.module === 'notifications');
    expect(group?.rights.map(r => r.key)).toEqual([
      ...EMAIL_TEMPLATE_RIGHT_KEYS,
    ]);
  });

  it('expands notifications.* wildcard to list and sync', () => {
    const expanded = expandRights(['notifications.*']);
    expect(expanded).toEqual(
      expect.arrayContaining([...EMAIL_TEMPLATE_RIGHT_KEYS]),
    );
    expect(expanded).not.toContain('notifications.emailTemplates.read');
  });

  it('operator preset includes list but not sync', () => {
    expect(OPERATOR_PRESET_RIGHTS).toContain(
      'notifications.emailTemplates.list',
    );
    expect(OPERATOR_PRESET_RIGHTS).not.toContain(
      'notifications.emailTemplates.sync',
    );
  });
});

describe('notifications.emailTemplates rights (API ↔ web catalog sync)', () => {
  it('matches web rights-catalog.ts email template keys', () => {
    const webSource = readFileSync(WEB_RIGHTS_CATALOG_PATH, 'utf8');
    const webKeys = emailTemplateKeysFromCatalogSource(webSource);

    expect(apiEmailTemplateKeys()).toEqual(webKeys);
    expect(webKeys).toEqual([...EMAIL_TEMPLATE_RIGHT_KEYS]);
  });
});

describe('notifications.emailTemplates @RequireRights on controllers', () => {
  it('list endpoint requires notifications.emailTemplates.list', () => {
    const source = readUseCaseController(
      'list-email-templates/list-email-templates.controller.ts',
    );
    expect(source).toContain(
      "@RequireRights('notifications.emailTemplates.list')",
    );
    expect(source).not.toContain('notifications.emailTemplates.read');
  });

  it('get endpoints require list (not read)', () => {
    const source = readUseCaseController(
      'get-email-template/get-email-template.controller.ts',
    );
    expect(source).toContain(
      "@RequireRights('notifications.emailTemplates.list')",
    );
    expect(source).not.toContain(
      "@RequireRights('notifications.emailTemplates.read')",
    );
    expect(source).not.toContain('notifications.emailTemplates.sync');
  });

  it('pull endpoint requires notifications.emailTemplates.sync', () => {
    const source = readUseCaseController(
      'pull-email-template/pull-email-template.controller.ts',
    );
    expect(source).toContain(
      "@RequireRights('notifications.emailTemplates.sync')",
    );
  });
});
