import { TENANT_ENTITY_LANG_ENUM } from 'src/modules/core/organization/tenant/entities/tenant.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum SETTINGS_ENTITY_EXTENSION_LIST_ENUM {
  STAFF = 'STAFF',
  HOTEL = 'HOTEL',
  OFFICE = 'OFFICE',
}

export enum EXTENSION_SETTINGS_ACCESS_CREDENTIALS_LIST_ENUM {
  MOBILE_KEY_ACCESS_CREDENTIAL = 'MOBILE_KEY_ACCESS_CREDENTIAL',
  PIN_CODE_ONLINE_ACCESS_CREDENTIAL = 'PIN_CODE_ONLINE_ACCESS_CREDENTIAL',
  PIN_CODE_OFFLINE_ACCESS_CREDENTIAL = 'PIN_CODE_OFFLINE_ACCESS_CREDENTIAL',
  KEYCARD_OFFLINE_ACCESS_CREDENTIAL = 'KEYCARD_OFFLINE_ACCESS_CREDENTIAL',
  KEYCARD_ONLINE_ACCESS_CREDENTIAL = 'KEYCARD_ONLINE_ACCESS_CREDENTIAL',
}

export enum EXTENSION_SETTINGS_NOTIFICATIONS_LIST_ENUM {
  EMAIL_NOTIFICATION = 'EMAIL_NOTIFICATION',
  WHATSAPP_NOTIFICATION = 'WHATSAPP_NOTIFICATION',
  SMS_NOTIFICATION = 'SMS_NOTIFICATION',
}

export enum EXTENSION_SETTINGS_PLUGINS_LIST_ENUM {
  CUSTOM_EMAIL_TEMPLATES_PLUGIN = 'CUSTOM_EMAIL_TEMPLATES_PLUGIN',
  CARDOSACCESS_V2_PLUGIN = 'CARDOSACCESS_V2_PLUGIN',
  NET_ENCODER_PLUGIN = 'NET_ENCODER_PLUGIN',
}

export enum EXTENSION_SETTINGS_PMS_LIST_ENUM {
  MEWS_PMS_INTEGRATION = 'MEWS_PMS_INTEGRATION',
  CLOUDBEDS_PMS_INTEGRATION = 'CLOUDBEDS_PMS_INTEGRATION',
}

export enum EXTENSION_SETTINGS_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  // CORE EXTENSIONS (staff / hotel / office)
  HAS_STAFF_EXTENSION = 'hasStaffExtension',
  HAS_STAFF_SCHEDULERS_EXTENSION = 'hasStaffSchedulersExtension',
  HAS_HOTEL_EXTENSION = 'hasHotelExtension',
  HAS_OFFICE_EXTENSION = 'hasOfficeExtension',
  // ACCESS_CREDENTIALS EXTENSIONS
  HAS_MOBILE_KEY_ACCESS_CREDENTIAL_EXTENSION = 'hasMobileKeyAccessCredentialExtension',
  HAS_PIN_CODE_ONLINE_ACCESS_CREDENTIAL_EXTENSION = 'hasPinCodeOnlineAccessCredentialExtension',
  HAS_PIN_CODE_OFFLINE_ACCESS_CREDENTIAL_EXTENSION = 'hasPinCodeOfflineAccessCredentialExtension',
  HAS_KEYCARD_OFFLINE_ACCESS_CREDENTIAL_EXTENSION = 'hasKeycardOfflineAccessCredentialExtension',
  HAS_KEYCARD_ONLINE_ACCESS_CREDENTIAL_EXTENSION = 'hasKeycardOnlineAccessCredentialExtension',
  // NOTIFICATIONS EXTENSIONS
  HAS_EMAIL_NOTIFICATION_EXTENSION = 'hasEmailNotificationExtension',
  HAS_WHATSAPP_NOTIFICATION_EXTENSION = 'hasWhatsappNotificationExtension',
  HAS_SMS_NOTIFICATION_EXTENSION = 'hasSMSNotificationExtension',
  // PLUGINS EXTENSIONS
  HAS_CUSTOM_EMAIL_TEMPLATES_PLUGIN_EXTENSION = 'hasCustomEmailTemplatesPluginExtension',
  HAS_CARDOSACCESS_V2_PLUGIN_EXTENSION = 'hasCardOSAccessV2PluginExtension',
  HAS_NET_ENCODER_PLUGIN_EXTENSION = 'hasNetEncoderPluginExtension',
  // PMS EXTENSIONS
  HAS_MEWS_PMS_INTEGRATION_EXTENSION = 'hasMewsPmsIntegrationExtension',
  HAS_CLOUDBEDS_PMS_INTEGRATION_EXTENSION = 'hasCloudBedsPmsIntegrationExtension',
  // ACCESS PROVISIONING
  USE_QUEUES = 'useQueues',
  // GENERAL SETTINGS
  PREFERRED_LANGUAGE = 'preferredLanguage',
  INFRASTRUCTURE_CODE_DIGITS_FOR_ROOM_SPACES = 'infrastructureCodeDigitsForRoomSpaces',
  CARD_ENCODER_SECTORS = 'cardEncoderSectors',
  // HOTEL SETTINGS
  HOTEL_CHECK_IN_DEFAULT_RESERVATION_DAYS = 'hotelCheckInDefaultReservationDays',
  HOTEL_CHECK_IN_DEFAULT_RESERVATION_CHECK_IN_TIME = 'hotelCheckInDefaultReservationCheckInTime',
  HOTEL_CHECK_IN_DEFAULT_RESERVATION_CHECK_OUT_TIME = 'hotelCheckInDefaultReservationCheckOutTime',
  HOTEL_CHECK_IN_SHOW_PASSCODES_AFTER_GENERATE = 'hotelCheckInShowPasscodesAfterGenerate',
  HOTEL_FAST_KEYCARD_RECORDING = 'hotelFastKeycardRecording',
  USE_CARD_OSACCESS3_GENERATE_SECTOR_DATA_V2 = 'useCardOSAccess3GenerateSectorDataV2',
  HOTEL_CHECK_IN_GUEST_DIGITS_FOR_PASSCODE = 'hotelCheckInGuestDigitsForPasscode',
  // STAFF SETTINGS
  STAFF_MEMBER_DIGITS_FOR_PASSCODE = 'staffMemberDigitsForPasscode',
  // MIFARE CLASSIC CARD SETTINGS
  MIFARE_CLASSIC_CARD_ACCESS_CREDENTIAL_SHOW_FULL_CARD_UID = 'mifareClassicCardAccessCredentialShowFullCardUid',
  // MIFARE DESFIRE CARD SETTINGS
  MIFARE_DESFIRE_CARD_ACCESS_CREDENTIAL_SHOW_FULL_CARD_UID = 'mifareDesfireCardAccessCredentialShowFullCardUid',
  // EACCESS_KEY SETTINGS
  EKEY_ACCESS_CREDENTIAL_MOVILE_APP_IOS_URL = 'ekeyAccessCredentialMovileAppIOSURL',
  EKEY_ACCESS_CREDENTIAL_MOVILE_APP_ANDROID_URL = 'ekeyAccessCredentialMovileAppAndroidURL',
  // CARDOSACCESS SETTINGS
  CARDOSACCESS_V2_PLUGIN_URL = 'cardOSAccessV2PluginURL',
  CARDOSACCESS_V2_PLUGIN_IS_ACR = 'cardOSAccessV2PluginIsACR',
  // NET CARD ENCODER SETTINGS
  NET_CARD_ENCODER_PLUGIN_URL = 'netCardEncoderPluginURL',
}

export enum EXTENSION_SETTINGS_ENTITY_INCLUDE_ENUM {}

@Entity({ name: 'settings' })
export class Settings {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  deletedAt: Date;

  @Column({ type: 'boolean', nullable: false, default: true })
  isActive: boolean;

  /* RELATIONS */

  /* PROPERTIES */

  // EXTENSIONS --------------------

  // CORE EXTENSIONS

  @Column({ type: 'boolean', nullable: false, default: true })
  hasStaffExtension: boolean;

  @Column({ type: 'boolean', nullable: false, default: false })
  hasStaffSchedulersExtension: boolean;

  @Column({ type: 'boolean', nullable: false, default: false })
  hasHotelExtension: boolean;

  @Column({ type: 'boolean', nullable: false, default: false })
  hasOfficeExtension: boolean;

  // ACCESS_CREDENTIALS EXTENSIONS

  @Column({ type: 'boolean', nullable: false, default: false })
  hasMobileKeyAccessCredentialExtension: boolean;

  @Column({ type: 'boolean', nullable: false, default: false })
  hasPinCodeOnlineAccessCredentialExtension: boolean;

  @Column({ type: 'boolean', nullable: false, default: false })
  hasPinCodeOfflineAccessCredentialExtension: boolean;

  @Column({ type: 'boolean', nullable: false, default: false })
  hasKeycardOfflineAccessCredentialExtension: boolean;

  @Column({ type: 'boolean', nullable: false, default: false })
  hasKeycardOnlineAccessCredentialExtension: boolean;

  // NOTIFICATIONS EXTENSIONS

  @Column({ type: 'boolean', nullable: false, default: false })
  hasEmailNotificationExtension: boolean;

  @Column({ type: 'boolean', nullable: false, default: false })
  hasWhatsappNotificationExtension: boolean;

  @Column({ type: 'boolean', nullable: false, default: false })
  hasSMSNotificationExtension: boolean;

  // PLUGINS EXTENSIONS

  @Column({ type: 'boolean', nullable: false, default: false })
  hasCustomEmailTemplatesPluginExtension: boolean;

  @Column({ type: 'boolean', nullable: false, default: false })
  hasCardOSAccessV2PluginExtension: boolean;

  @Column({ type: 'boolean', nullable: false, default: false })
  hasNetEncoderPluginExtension: boolean;

  // PMS EXTENSIONS

  @Column({ type: 'boolean', nullable: false, default: false })
  hasMewsPmsIntegrationExtension: boolean;

  @Column({ type: 'boolean', nullable: false, default: false })
  hasCloudBedsPmsIntegrationExtension: boolean;

  // CORE EXTENSION SETTINGS --------------------

  // ACCESS PROVISIONING

  // When true, MOBILE_KEY / PIN_CODE_ONLINE / KEYCARD_ONLINE provisioning is enqueued
  // (AccessProvisioningTask) instead of calling Omnilock synchronously.
  @Column({ type: 'boolean', nullable: false, default: false })
  useQueues: boolean;

  // GENERAL SETTINGS

  @Column({ nullable: true, default: TENANT_ENTITY_LANG_ENUM.ENGLISH })
  preferredLanguage: TENANT_ENTITY_LANG_ENUM;

  // Defaults: see `settings-defaults.util.ts` (mirrored in DB migration 177970).
  @Column({ nullable: true, default: 4 })
  infrastructureCodeDigitsForRoomSpaces: number;

  @Column({ nullable: true, default: '0111111111111111' })
  cardEncoderSectors: string;

  // HOTEL SETTINGS

  @Column({
    type: 'integer',
    nullable: true,
    default: 2,
  })
  hotelCheckInDefaultReservationDays: number;

  @Column({
    type: 'varchar',
    length: 16,
    nullable: true,
    default: '8:00',
  })
  hotelCheckInDefaultReservationCheckInTime: string;

  @Column({
    type: 'varchar',
    length: 16,
    nullable: true,
    default: '14:00',
  })
  hotelCheckInDefaultReservationCheckOutTime: string;

  @Column({
    type: 'boolean',
    nullable: true,
    default: true,
  })
  hotelCheckInShowPasscodesAfterGenerate: boolean;

  // When true, hotel check-in prepares UPSM while choosing credentials, then
  // encodes the physical card before committing the stay.
  @Column({
    type: 'boolean',
    nullable: false,
    default: false,
  })
  hotelFastKeycardRecording: boolean;

  // When true, card payloads include startDate and CardOSAccess3 encodes with
  // GenerateSectorData_V2. Same flag as OSAccess 1. Requires new lock firmware.
  @Column({
    name: 'use_card_osaccess3_generate_sector_data_v2',
    type: 'boolean',
    nullable: false,
    default: false,
  })
  useCardOSAccess3GenerateSectorDataV2: boolean;

  @Column({
    type: 'integer',
    nullable: true,
    default: 4,
  })
  hotelCheckInGuestDigitsForPasscode: number;

  // STAFF SETTINGS

  @Column({
    type: 'integer',
    nullable: true,
    default: 6,
  })
  staffMemberDigitsForPasscode: number;

  // ACCESS_CREDENTIALS EXTENSION SETTINGS --------------------

  // MIFARE CLASSIC CARD SETTINGS

  @Column({ type: 'boolean', nullable: true, default: false })
  mifareClassicCardAccessCredentialShowFullCardUid: boolean;

  // MIFARE DESFIRE CARD SETTINGS

  @Column({ type: 'boolean', nullable: true, default: false })
  mifareDesfireCardAccessCredentialShowFullCardUid: boolean;

  // PASSCODE SETTINGS

  // EACCESS_KEY SETTINGS

  @Column({
    type: 'varchar',
    length: 1024,
    nullable: true,
    default:
      'https://itunes.apple.com/us/app/upaccess-key/id1455347026?l=es&ls=1&mt=8',
  })
  ekeyAccessCredentialMovileAppIOSURL: string;

  @Column({
    type: 'varchar',
    length: 1024,
    nullable: true,
    default:
      'https://play.google.com/store/apps/details?id=com.omnitecsystems.upaccess-key',
  })
  ekeyAccessCredentialMovileAppAndroidURL: string;

  // NOTIFICATIONS EXTENSION SETTINGS --------------------

  // PLUGINS EXTENSION SETTINGS --------------------

  // CARDOSACCESS SETTINGS

  @Column({
    type: 'varchar',
    length: 512,
    nullable: true,
    default: 'http://127.0.0.1:8080',
  })
  cardOSAccessV2PluginURL: string;

  @Column({ type: 'boolean', nullable: true, default: true })
  cardOSAccessV2PluginIsACR: boolean;

  // NET CARD ENCODER SETTINGS

  @Column({
    type: 'varchar',
    length: 512,
    nullable: true,
    default: 'http://127.0.0.1:8080',
  })
  netCardEncoderPluginURL: string;

  // PMS EXTENSION SETTINGS --------------------
}
