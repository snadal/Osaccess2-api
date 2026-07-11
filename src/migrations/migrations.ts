import type { DataSourceOptions } from 'typeorm';

import { InitTenantSchema1779026239427 } from './1779026239427-init_tenant_schema';
import { AddLockOmnilockStatusColumns1779100000000 } from './1779100000000-add_lock_omnilock_status_columns';
import { AddLockSlotIsSecurityDevice1779200000000 } from './1779200000000-add_lock_slot_is_security_device';
import { DeviceOmnilockRawCoverage1779300000000 } from './1779300000000-device_omnilock_raw_coverage';
import { RenameAccessCredentialTypes1779400000000 } from './1779400000000-rename_pin_code_access_types';
import { RenameMobileAccessKeyType1779500000000 } from './1779500000000-rename_mobile_access_key_type';
import { AddTenantUseQueues1779600000000 } from './1779600000000-add_tenant_use_queues';
import { MoveUseQueuesToSettings1779700000000 } from './1779700000000-move_use_queues_to_settings';
import { EnforceSettingsSingleton1779800000000 } from './1779800000000-enforce_settings_singleton';

/**
 * Migrations registered explicitly so they always load in `nest start` /
 * `dist/...` builds (glob patterns on `__dirname` are unreliable).
 */
export const migrations: NonNullable<DataSourceOptions['migrations']> = [
  InitTenantSchema1779026239427,
  AddLockOmnilockStatusColumns1779100000000,
  AddLockSlotIsSecurityDevice1779200000000,
  DeviceOmnilockRawCoverage1779300000000,
  RenameAccessCredentialTypes1779400000000,
  RenameMobileAccessKeyType1779500000000,
  AddTenantUseQueues1779600000000,
  MoveUseQueuesToSettings1779700000000,
  EnforceSettingsSingleton1779800000000,
];
