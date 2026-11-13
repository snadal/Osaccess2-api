import type { DataSourceOptions } from 'typeorm';

import { InitTenantSchema1779026239427 } from './1779026239427-init_tenant_schema';
import { AddLockOmnilockStatusColumns1779100000000 } from './1779100000000-add_lock_omnilock_status_columns';
import { AddLockSlotIsSecurityDevice1779200000000 } from './1779200000000-add_lock_slot_is_security_device';
import { DeviceOmnilockRawCoverage1779300000000 } from './1779300000000-device_omnilock_raw_coverage';
import { Feature154AccessTypesUseQueuesSingletons1779400000000 } from './1779400000000-feature_154_access_types_use_queues_singletons';
import { Feature154AccessCredentialExtensions1779500000000 } from './1779500000000-feature_154_access_credential_extensions';
import { Feature154MoveTenantFieldsToSettings1779600000000 } from './1779600000000-feature_154_move_tenant_fields_to_settings';
import { Feature154SettingsOperationalDefaults1779700000000 } from './1779700000000-feature_154_settings_operational_defaults';
import { Feature302TenantMigratedAt1779800000000 } from './1779800000000-feature_302_tenant_migrated_at';
import { Feature360TenantOsadminTenantId1779900000000 } from './1779900000000-feature_360_tenant_osadmin_tenant_id';
import { FeatureHotelFastKeycardRecording1780000000000 } from './1780000000000-feature_hotel_fast_keycard_recording';
import { FeatureAccessCredentialConfirmationTimeMs1780100000000 } from './1780100000000-feature_access_credential_confirmation_time_ms';
import { Feature650CardOsaccess3SectorDataV21780200000000 } from './1780200000000-feature_650_cardosaccess3_sector_data_v2';
import { EdgeAccessPolicyCodeUnique1780300000000 } from './1780300000000-edge_access_policy_code_unique';

/**
 * Migrations registered explicitly so they always load in `nest start` /
 * `dist/...` builds (glob patterns on `__dirname` are unreliable).
 */
export const migrations: NonNullable<DataSourceOptions['migrations']> = [
  InitTenantSchema1779026239427,
  AddLockOmnilockStatusColumns1779100000000,
  AddLockSlotIsSecurityDevice1779200000000,
  DeviceOmnilockRawCoverage1779300000000,
  Feature154AccessTypesUseQueuesSingletons1779400000000,
  Feature154AccessCredentialExtensions1779500000000,
  Feature154MoveTenantFieldsToSettings1779600000000,
  Feature154SettingsOperationalDefaults1779700000000,
  Feature302TenantMigratedAt1779800000000,
  Feature360TenantOsadminTenantId1779900000000,
  FeatureHotelFastKeycardRecording1780000000000,
  FeatureAccessCredentialConfirmationTimeMs1780100000000,
  Feature650CardOsaccess3SectorDataV21780200000000,
  EdgeAccessPolicyCodeUnique1780300000000,
];
