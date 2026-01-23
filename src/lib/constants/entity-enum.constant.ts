/**
 * ENUM CONSTANTS.
 * Need to be sync with the enum.constant.ts in the web project.
 */

export enum THEME_ENUM {
  SYSTEM = 'SYSTEM',
  LIGHT = 'LIGHT',
  DARK = 'DARK',
  CLASSIC = 'CLASSIC',
  OMNITEC = 'OMNITEC',
}

export enum LANG_ENUM {
  ENGLISH = 'EN',
  SPANISH = 'ES',
  ITALIAN = 'IT',
  FRENCH = 'FR',
  GERMAN = 'DE',
}

// TENANT ENTITY

export enum TENANT_ENTITY_FIELDS_ENUM {
  NAME = 'name',
  SUBDOMAIN = 'subdomain',
  //MASTER_USER_EMAIL = 'masterUserEmail',  // Hidden field.
  //MASTER_USER_PASSWORD = 'masterUserPassword',  // Hidden field.
  //API_KEY = 'apiKey',  // Hidden field.
  //OMNILOCK_ID = 'omnilockId', // Hidden field.
  //OMNILOCK_USERNAME = 'omnilockUsername', // Hidden field.
  //OMNILOCK_PASSWORD = 'omnilockPassword', // Hidden field.
  //OMNILOCK_HOTEL_DATA = 'omnilockHotelData', // Hidden field.
  TIME_ZONE = 'timeZone',
  PREFERRED_LANGUAGE = 'preferredLanguage',
  INFRASTRUCTURE_CODE_DIGITS_FOR_ROOM_SPACES = 'infrastructureCodeDigitsForRoomSpaces',
  USE_LOCAL_LOG_SERVICE = 'useLocalLogService',
  USE_EXTERNAL_LOG_SERVICE = 'useExternalLogService',
  EXTERNAL_LOG_SERVICE_URL = 'externalLogServiceUrl',
  OSACCESS_SERVICE_URL = 'osaccessServiceUrl',
  OSACCESS_WEB_URL = 'osaccessWebUrl',
  OMNILOCK_SERVICE_URL = 'omnilockServiceUrl',
  CARD_ENCODER_SECTORS = 'cardEncoderSectors',
  IS_FULL_INITIALIZED = 'isFullInitialized',
}

// USER ENTITY

export enum USER_ENTITY_ROLE_ENUM {
  API_KEY_USER = 'APIKEY_USER', // Api key user role.
  ROOT = 'ROOT', // Hidden users.
  ADMIN = 'ADMIN', // Total control.
  DELEGATE = 'DELEGATE', // Partial control.
  AUDITOR = 'AUDITOR', // Only access to read data.
  ASSOCIATE = 'ASSOCIATE', // Only access to read own data.
  GUEST = 'GUEST', // No access to any data.
  ANY = 'ANY', // Explicitly permissive role
}

export enum USER_ENTITY_EXTENSION_ENUM {
  STAFF_MANAGEMENT = 'STAFF_MANAGEMENT',
  HOTEL_MANAGEMENT = 'HOTEL_MANAGEMENT',
  OFFICE_MANAGEMENT = 'OFFICE_MANAGEMENT',
}

export enum USER_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  ROLE = 'role',
  NAME = 'name',
  EMAIL = 'email',
  PASSWORD = 'password',
  PHONE_NUMBER = 'phoneNumber',
  HAS_OSACCESS_ACCOUNT = 'hasOSAccessAccount',
  HAS_UPKEY_ACCOUNT = 'hasUpkeyAccount',
  HAS_RENTANDPASS_ACCOUNT = 'hasRentandpassAccount',
}

export enum USER_ENTITY_INCLUDE_ENUM {
  PROFILE = 'profile',
  ROLE = 'role',
  CREATED_PERMISSIONS = 'createdPermissions',
  OWNED_PERMISSIONS = 'ownedPermissions',
  CREATED_METHODS = 'createdMethods',
}

// ZONE ENTITY

export enum ZONE_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  NAME = 'name',
  DESCRIPTION = 'description',
  BUILD_NO = 'buildNo',
}

export enum ZONE_ENTITY_INCLUDE_ENUM {
  FLOORS = 'floors',
}

// FLOOR ENTITY

export enum FLOOR_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  NAME = 'name',
  DESCRIPTION = 'description',
  FLOOR_NO = 'floorNo',
}

export enum FLOOR_ENTITY_INCLUDE_ENUM {
  ZONE = 'zone',
  SPACES = 'spaces',
}

// SPACE ENTITY

export enum SPACE_ENTITY_TYPE_ENUM {
  ROOM = 'room',
  COMMON_AREA = 'commonArea',
}

export enum SPACE_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  TYPE = 'type',
  NAME = 'name',
  DESCRIPTION = 'description',
}

export enum SPACE_ENTITY_INCLUDE_ENUM {
  FLOOR = 'floor',
  SUB_SPACES = 'subSpaces',
  SPACE_TAGS = 'spaceTags',
  PERMISSIONS = 'permissions',
  METHODS = 'methods',
}

// SUB SPACE ENTITY

export enum SUB_SPACE_ENTITY_TYPE_ENUM {
  DEFAULT = 'default',
  COMPLEMENTARY = 'complementary',
}

export enum SUB_SPACE_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  TYPE = 'type',
  NAME = 'name',
  DESCRIPTION = 'description',
}

export enum SUB_SPACE_ENTITY_INCLUDE_ENUM {
  SPACE = 'space',
  LOCK_SLOTS = 'lockSlots',
  PERMISSIONS = 'permissions',
  METHODS = 'methods',
}

// LOCK SLOT ENTITY

export enum LOCK_SLOT_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  NAME = 'name',
}

export enum LOCK_SLOT_ENTITY_INCLUDE_ENUM {
  SUB_SPACE = 'subSpace',
  LOCK = 'lock',
  KEYS = 'keys',
  LOCK_SLOT_RECORDS = 'lockSlotRecords',
}

// LOCK ENTITY

export enum LOCK_ENTITY_TYPE_ENUM {
  SLIM = 'slim',
  SMARTPASS = 'smartpass',
  LOCKER = 'locker',
}

export enum LOCK_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  EXTERNAL_ID = 'externalId',
  TYPE = 'type',
  NAME = 'name',
  ALIAS = 'alias',
  BUILD_NO = 'buildNo',
  FLOOR_NO = 'floorNo',
  MAC_ADDRESS = 'macAddress',
  FEATURE_VALUE = 'featureValue',
  SPECIAL_VALUE = 'specialValue',
  AUTO_LOCK_TIME = 'autoLockTime',
  FIRMWARE_REVISION = 'firmwareRevision',
  DATA = 'data',
  HAS_CARD_READER = 'hasCardReader',
  HAS_KEYBOARD = 'hasKeyboard',
  HAS_SOUND = 'hasSound',
  TIMEZONE_OFFSET = 'timezoneOffset',
}

export enum LOCK_ENTITY_INCLUDE_ENUM {
  LOCK_SLOT = 'lockSlot',
}

// GATEWAY SLOT ENTITY

export enum GATEWAY_SLOT_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  NAME = 'name',
}

export enum GATEWAY_SLOT_ENTITY_INCLUDE_ENUM {
  GATATEWAY = 'gateway',
}

// GATEWAY ENTITY

export enum GATEWAY_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  EXTERNAL_ID = 'externalId',
  NAME = 'name',
  ALIAS = 'alias',
  MAC_ADDRESS = 'macAddress',
  VERSION = 'version',
}

export enum GATEWAY_ENTITY_INCLUDE_ENUM {
  GATATEWAY_SLOT = 'gatewaySlot',
}

// SPACE TAG

export enum SPACE_TAG_ENTITY_TYPE_ENUM {}

export enum SPACE_TAG_ENTITY_FIELDS_ENUM {}

export enum SPACE_TAG_ENTITY_INCLUDE_ENUM {}

// PERMISSION ENTITY

export enum PERMISSION_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  VALID_FROM = 'validFrom',
  VALID_TO = 'validTo',
}

export enum PERMISSION_ENTITY_INCLUDE_ENUM {
  CREATED_BY = 'createdBy',
  OWNER = 'owner',
  METHODS = 'methods',
  ZONES = 'zones',
  FLOORS = 'floors',
  SPACES = 'spaces',
  SUB_SPACES = 'subSpaces',
}

// METHOD ENTITY

export enum METHOD_ENTITY_TYPE_ENUM {
  GATEWAY = 'gateway',
  MIFARE_CLASSIC = 'mifareClassic',
  MIFARE_DESFIRE = 'mifareDesfire',
  PASSCODE = 'passcode',
  E_KEY = 'eKey',
  WALLET = 'wallet',
}

export enum METHOD_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  TYPE = 'type',
  VALID_FROM = 'startAt',
  VALID_TO = 'endAt',
}

export enum METHOD_ENTITY_INCLUDE_ENUM {
  CREATED_BY = 'createdBy',
  PERMISSION = 'permission',
  ZONES = 'zones',
  FLOORS = 'floors',
  SPACES = 'spaces',
  SUB_SPACES = 'subSpaces',
  KEYS = 'keys',
}

// KEY ENTITY

export enum KEY_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  METHOD_ID = 'methodId',
  LOCK_SLOT_ID = 'lockSlotId',
  TYPE = 'type',
  VALID_FROM = 'validFrom',
  VALID_TO = 'validTo',
  IS_RECORDED = 'isRecorded',
  RECORDED_AT = 'recordedAt',
  EXTERNAL_ID = 'externalId',
  VALUE = 'value',
  ATTEMPTS = 'attempts',
  ERROR = 'error',
  INVALIDATED_AT = 'invalidatedAt',
  RECORDED_TIME = 'recordedTime',
  INVALIDATED_TIME = 'invalidatedTime',
}

export enum KEY_ENTITY_INCLUDE_ENUM {
  METHOD = 'method',
  LOCK_SLOT_RECORDS = 'lockSlotRecords',
  LOCK_SLOT = 'lockSlot',
}

// LOCK SLOT RECORD

export enum LOCK_SLOT_RECORD_ENTITY_TYPE_ENUM {}

export enum LOCK_SLOT_RECORD_ENTITY_RECORD_TYPE_ENUM {}

export enum LOCK_SLOT_RECORD_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
}

export enum LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM {
  LOCK_SLOT = 'lockSlot',
  KEY = 'key',
  USER = 'user',
}

// COMMON GET ENTITY

export enum COMMON_PAGINATION_SORT_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
}

export enum COMMON_PAGINATION_ORDER_ENUM {
  ASC = 'ASC',
  DESC = 'DESC',
}

// EMAIL TEMPLATE ENTITY

export enum EMAIL_TEMPLATE_ENTITY_TYPE_ENUM {
  RESERVATION = 'reservation',
  STAFF = 'staff',
  OFFICE = 'office',
  OTHER = 'other',
}

export enum EMAIL_TEMPLATE_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  TYPE = 'type',
}

// No hasincludes for now.
export enum EMAIL_TEMPLATE_ENTITY_INCLUDE_ENUM {}

// EXTENSION SETTINGS ENTITY

export enum EXTENSION_SETTINGS_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  // MANAGEMENT EXTENSIONS
  HAS_STAFF_MANAGEMENT_EXTENSION = 'hasStaffManagementExtension',
  HAS_HOTEL_MANAGEMENT_EXTENSION = 'hasHotelManagementExtension',
  HAS_OFFICE_MANAGEMENT_EXTENSION = 'hasOfficeManagementExtension',
  // METHODS EXTENSIONS
  HAS_MIFARE_CLASSIC_CARD_METHOD_EXTENSION = 'hasMifareClassicCardMethodExtension',
  HAS_MIFARE_DESFIRE_CARD_METHOD_EXTENSION = 'hasMifareDesfireCardMethodExtension',
  HAS_PASSCODE_METHOD_EXTENSION = 'hasPasscodeMethodExtension',
  HAS_EKEY_METHOD_EXTENSION = 'hasEkeyMethodExtension',
  HAS_WALLET_METHOD_EXTENSION = 'hasWalletMethodExtension',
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
  MIFARE_CLASSIC_CARD_METHOD_SHOW_FULL_CARD_UID = 'mifareClassicCardMethodShowFullCardUid',
  // MIFARE DESFIRE CARD SETTINGS
  MIFARE_DESFIRE_CARD_METHOD_SHOW_FULL_CARD_UID = 'mifareDesfireCardMethodShowFullCardUid',
  // EKEY SETTINGS
  EKEY_METHOD_MOVILE_APP_IOS_URL = 'ekeyMethodMovileAppIOSURL',
  EKEY_METHOD_MOVILE_APP_ANDROID_URL = 'ekeyMethodMovileAppAndroidURL',
  // CARDOSACCESS SETTINGS
  CARDOSACCESS_V2_PLUGIN_URL = 'cardOSAccessV2PluginURL',
  CARDOSACCESS_V2_PLUGIN_IS_ACR = 'cardOSAccessV2PluginIsACR',
  // NET CARD ENCODER SETTINGS
  NET_CARD_ENCODER_PLUGIN_URL = 'netCardEncoderPluginURL',
}

export enum EXTENSION_SETTINGS_ENTITY_INCLUDE_ENUM {}

// HTTP_LOG ENTITY ENUMS

export enum HTTP_LOG_ENTITY_FIELDS_ENUM {
  ID = 'id',
  TRACE_ID = 'traceId',
  USER_ID = 'userId',
  USER_ID_RELATION = 'userIdRelation',
  API_KEY_ID = 'apiKeyId',
  METHOD = 'method',
  URL = 'url',
  STATUS_CODE = 'statusCode',
  ERROR_MESSAGE = 'errorMessage',
  QUERY_PARAMS = 'queryParams',
  REQUEST_BODY = 'requestBody',
  RESPONSE_BODY = 'responseBody',
  IP_ADDRESS = 'ipAddress',
  USER_AGENT = 'userAgent',
  RESPONSE_TIME = 'responseTime',
  CREATED_AT = 'createdAt',
}

export enum HTTP_LOG_ENTITY_INCLUDE_ENUM {
  USER = 'user',
}

// CARD READER ENTITY

export enum CARD_READER_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  TYPE = 'type',
  NAME = 'name',
  DESCRIPTION = 'description',
  URL = 'url',
  MAC = 'mac',
  IS_ACR = 'isACR',
}

export enum CARD_READER_ENTITY_INCLUDE_ENUM {}

// PROFILE ENTITY

export enum PROFILE_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  NAME = 'name',
  DESCRIPTION = 'description',
}

export enum PROFILE_ENTITY_INCLUDE_ENUM {
  USERS = 'users',
  ZONES = 'zones',
  FLOORS = 'floors',
  SPACES = 'spaces',
  SUB_SPACES = 'subSpaces',
}
