import type { DataSourceOptions } from 'typeorm';

import { InitTenantSchema1779026239427 } from './1779026239427-init_tenant_schema';
import { AddStaffSchedulersExtensionSettings1779200000000 } from './1779200000000-add-staff-schedulers-extension-settings';
import { RoleRightsReplaceBooleanColumns1779400000000 } from './1779400000000-role-rights-replace-boolean-columns';
import { DropUserHasRentandpassAccount1779500000000 } from './1779500000000-drop-user-has-rentandpass-account';

/**
 * Migrations registered explicitly so they always load in `nest start` /
 * `dist/...` builds (glob patterns on `__dirname` are unreliable).
 */
export const migrations: NonNullable<DataSourceOptions['migrations']> = [
  InitTenantSchema1779026239427,
  AddStaffSchedulersExtensionSettings1779200000000,
  RoleRightsReplaceBooleanColumns1779400000000,
  DropUserHasRentandpassAccount1779500000000,
];
