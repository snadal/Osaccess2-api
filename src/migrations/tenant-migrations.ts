import type { DataSourceOptions } from 'typeorm';

import { RenameExtensionSettingsToSettings1778352000001 } from './1778352000001-rename-extension-settings-to-settings.migration';
import { ShortenManagementExtensionValues1778400000000 } from './1778400000000-shorten-management-extension-values.migration';
import { RenameSchedulerTableToAccessScheduler1778500000000 } from './1778500000000-rename-scheduler-table-to-access-scheduler.migration';

/**
 * Tenant migrations registered explicitly so they always load in `nest start` /
 * `dist/src/...` builds (glob patterns on `__dirname` are unreliable for `*.migration.js`).
 */
export const tenantMigrations: NonNullable<DataSourceOptions['migrations']> = [
  RenameExtensionSettingsToSettings1778352000001,
  ShortenManagementExtensionValues1778400000000,
  RenameSchedulerTableToAccessScheduler1778500000000,
];
