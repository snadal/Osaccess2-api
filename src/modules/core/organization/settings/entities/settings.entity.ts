import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM {
  STAFF_MANAGEMENT = 'STAFF_MANAGEMENT',
  HOTEL_MANAGEMENT = 'HOTEL_MANAGEMENT',
  OFFICE_MANAGEMENT = 'OFFICE_MANAGEMENT',
}

export enum EXTENSION_SETTINGS_ACCESS_CREDENTIALS_LIST_ENUM {
  MIFARE_CLASSIC_CARD_ACCESS_CREDENTIAL = 'MIFARE_CLASSIC_CARD_ACCESS_CREDENTIAL',
  MIFARE_DESFIRE_CARD_ACCESS_CREDENTIAL = 'MIFARE_DESFIRE_CARD_ACCESS_CREDENTIAL',
  PASSCODE_ACCESS_CREDENTIAL = 'PASSCODE_ACCESS_CREDENTIAL',
  EACCESS_KEY_ACCESS_CREDENTIAL = 'EACCESS_KEY_ACCESS_CREDENTIAL',
  WALLET_ACCESS_CREDENTIAL = 'WALLET_ACCESS_CREDENTIAL',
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
  // MANAGEMENT EXTENSIONS
  HAS_STAFF_MANAGEMENT_EXTENSION = 'hasStaffManagementExtension',
  HAS_HOTEL_MANAGEMENT_EXTENSION = 'hasHotelManagementExtension',
  HAS_OFFICE_MANAGEMENT_EXTENSION = 'hasOfficeManagementExtension',
  // ACCESS_CREDENTIALS EXTENSIONS
  HAS_MIFARE_CLASSIC_CARD_ACCESS_CREDENTIAL_EXTENSION = 'hasMifareClassicCardAccessCredentialExtension',
  HAS_MIFARE_DESFIRE_CARD_ACCESS_CREDENTIAL_EXTENSION = 'hasMifareDesfireCardAccessCredentialExtension',
  HAS_PASSCODE_ACCESS_CREDENTIAL_EXTENSION = 'hasPasscodeAccessCredentialExtension',
  HAS_EKEY_ACCESS_CREDENTIAL_EXTENSION = 'hasEkeyAccessCredentialExtension',
  HAS_WALLET_ACCESS_CREDENTIAL_EXTENSION = 'hasWalletAccessCredentialExtension',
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
  // HOTEL SETTINGS
  HOTEL_MANAGEMENT_CHECK_IN_DEFAULT_RESERVATION_DAYS = 'hotelManagementCheckInDefaultReservationDays',
  HOTEL_MANAGEMENT_CHECK_IN_DEFAULT_RESERVATION_CHECK_IN_TIME = 'hotelManagementCheckInDefaultReservationCheckInTime',
  HOTEL_MANAGEMENT_CHECK_IN_DEFAULT_RESERVATION_CHECK_OUT_TIME = 'hotelManagementCheckInDefaultReservationCheckOutTime',
  HOTEL_MANAGEMENT_CHECK_IN_SHOW_PASSCODES_AFTER_GENERATE = 'hotelManagementCheckInShowPasscodesAfterGenerate',
  HOTEL_MANAGEMENT_CHECK_IN_GUEST_DIGITS_FOR_PASSCODE = 'hotelManagementCheckInGuestDigitsForPasscode',
  // STAFF SETTINGS
  STAFF_MANAGEMENT_MEMBER_DIGITS_FOR_PASSCODE = 'staffManagementMemberDigitsForPasscode',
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

@Entity({ name: 'extension_settings' })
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

  @Column({ default: true })
  isActive: boolean;

  /* RELATIONS */

  /* PROPERTIES */

  // EXTENSIONS --------------------

  // MANAGEMENT EXTENSIONS

  @Column({ nullable: false, default: true })
  hasStaffManagementExtension: boolean;

  @Column({ nullable: false, default: false })
  hasHotelManagementExtension: boolean;

  @Column({ nullable: false, default: false })
  hasOfficeManagementExtension: boolean;

  // ACCESS_CREDENTIALS EXTENSIONS

  @Column({ nullable: false, default: false })
  hasMifareClassicCardAccessCredentialExtension: boolean;

  @Column({ nullable: false, default: false })
  hasMifareDesfireCardAccessCredentialExtension: boolean;

  @Column({ nullable: false, default: false })
  hasPasscodeAccessCredentialExtension: boolean;

  @Column({ nullable: false, default: false })
  hasEkeyAccessCredentialExtension: boolean;

  @Column({ nullable: false, default: false })
  hasWalletAccessCredentialExtension: boolean;

  // NOTIFICATIONS EXTENSIONS

  @Column({ nullable: false, default: false })
  hasEmailNotificationExtension: boolean;

  @Column({ nullable: false, default: false })
  hasWhatsappNotificationExtension: boolean;

  @Column({ nullable: false, default: false })
  hasSMSNotificationExtension: boolean;

  // PLUGINS EXTENSIONS

  @Column({ nullable: false, default: false })
  hasCustomEmailTemplatesPluginExtension: boolean;

  @Column({ nullable: false, default: false })
  hasCardOSAccessV2PluginExtension: boolean;

  @Column({ nullable: false, default: false })
  hasNetEncoderPluginExtension: boolean;

  // PMS EXTENSIONS

  @Column({ nullable: false, default: false })
  hasMewsPmsIntegrationExtension: boolean;

  @Column({ nullable: false, default: false })
  hasCloudBedsPmsIntegrationExtension: boolean;

  // MANAGEMENT EXTENSION SETTINGS --------------------

  // HOTEL SETTINGS

  @Column({ nullable: true, default: 2 })
  hotelManagementCheckInDefaultReservationDays: number;

  @Column({ nullable: true, default: '8:00' })
  hotelManagementCheckInDefaultReservationCheckInTime: string;

  @Column({ nullable: true, default: '14:00' })
  hotelManagementCheckInDefaultReservationCheckOutTime: string;

  @Column({ nullable: true, default: true })
  hotelManagementCheckInShowPasscodesAfterGenerate: boolean;

  @Column({ nullable: true, default: 4 })
  hotelManagementCheckInGuestDigitsForPasscode: number;

  // STAFF SETTINGS

  @Column({ nullable: true, default: 6 })
  staffManagementMemberDigitsForPasscode: number;

  // ACCESS_CREDENTIALS EXTENSION SETTINGS --------------------

  // MIFARE CLASSIC CARD SETTINGS

  @Column({ nullable: true, default: false })
  mifareClassicCardAccessCredentialShowFullCardUid: boolean;

  // MIFARE DESFIRE CARD SETTINGS

  @Column({ nullable: true, default: false })
  mifareDesfireCardAccessCredentialShowFullCardUid: boolean;

  // PASSCODE SETTINGS

  // EACCESS_KEY SETTINGS

  @Column({
    nullable: true,
    default:
      'https://itunes.apple.com/us/app/upaccess-key/id1455347026?l=es&ls=1&mt=8',
  })
  ekeyAccessCredentialMovileAppIOSURL: string;

  @Column({
    nullable: true,
    default:
      'https://play.google.com/store/apps/details?id=com.omnitecsystems.upaccess-key',
  })
  ekeyAccessCredentialMovileAppAndroidURL: string;

  // NOTIFICATIONS EXTENSION SETTINGS --------------------

  // PLUGINS EXTENSION SETTINGS --------------------

  // CARDOSACCESS SETTINGS

  @Column({ nullable: true, default: 'http://127.0.0.1:8080' })
  cardOSAccessV2PluginURL: string;

  @Column({ nullable: true, default: true })
  cardOSAccessV2PluginIsACR: boolean;

  // NET CARD ENCODER SETTINGS

  @Column({ nullable: true, default: 'http://127.0.0.1:8080' })
  netCardEncoderPluginURL: string;

  // PMS EXTENSION SETTINGS --------------------
}
