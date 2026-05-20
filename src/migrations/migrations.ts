import type { DataSourceOptions } from 'typeorm';

import { InitTenantSchema1779026239427 } from './1779026239427-init_tenant_schema';
import { AddLockOmnilockStatusColumns1779100000000 } from './1779100000000-add_lock_omnilock_status_columns';

/**
 * Migrations registered explicitly so they always load in `nest start` /
 * `dist/...` builds (glob patterns on `__dirname` are unreliable).
 */
export const migrations: NonNullable<DataSourceOptions['migrations']> = [
  InitTenantSchema1779026239427,
  AddLockOmnilockStatusColumns1779100000000,
];
