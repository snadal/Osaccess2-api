/**
 * ENUM CONSTANTS.
 * Need to be sync with the enum.constant.ts in the web project.
 */

export enum THEME_ENUM {
  SYSTEM = 'system',
  LIGHT = 'light',
  DARK = 'dark',
  CLASSIC = 'classic',
  OMNITEC = 'omnitec',
}

export enum LANG_ENUM {
  EN = 'en',
  ES = 'es',
  IT = 'it',
  FR = 'fr',
  DE = 'de',
  ZH = 'zh',
}

// USER ENTITY

export enum USER_ENTITY_ROLE_ENUM {
  // Algo superior MASTER o similar.
  API_KEY_USER = 'apikeyuser', // 👈 api key user role.
  MASTER = 'master', // 👈 master user role. Hidden users.
  ADMIN = 'admin', // Total control. A nivel de Cliente.
  DELEGATE = 'delegate', // Partial control.
  AUDITOR = 'auditor', // Only access to read data.
  ASSOCIATE = 'associate', // Only access to read own data.
  GUEST = 'guest', // No access to any data.
  ANY = 'any', // 👈 explicitly permissive role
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
}

export enum USER_ENTITY_INCLUDE_ENUM {
  CREATED_PERMISSIONS = 'createdPermissions',
  OWN_PERMISSIONS = 'ownPermissions',
  CREATED_METHODS = 'createdMethods',
}

// BLOCK ENTITY

export enum BLOCK_ENTITY_TYPE_ENUM {
  ZONE = 'zone',
  FLOOR = 'floor',
}

export enum BLOCK_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  TYPE = 'type',
  NAME = 'name',
  INDEX = 'index',
  DESCRIPTION = 'description',
  BLOCK_NO = 'blockNo',
}

export enum BLOCK_ENTITY_INCLUDE_ENUM {
  ZONE_SPACES = 'zoneSpaces',
  FLOOR_SPACES = 'floorSpaces',
  PERMISSIONS = 'permissions',
  METHODS = 'methods',
  //KEYS = 'keys', // Not implemented yet.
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
  ZONE = 'zone',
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
  LOCK_SLOT_ACTIVITY = 'lockSlotActivity',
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
  B_HAS_CARD_READER = 'bHasCardReader',
  B_HAS_KEYBOARD = 'bHasKeyboard',
  B_HAS_SOUND = 'bHasSound',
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

export enum PERMISSION_ENTITY_TYPE_ENUM {
  ACCESS = 'access',
  RESERVATION = 'reservation',
}

export enum PERMISSION_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  TYPE = 'type',
  VALID_FROM = 'validFrom',
  VALID_TO = 'validTo',
}

export enum PERMISSION_ENTITY_INCLUDE_ENUM {
  USER_CREATOR = 'userCreator',
  USER_OWNER = 'userOwner',
  METHODS = 'methods',
  BLOCKS = 'blocks',
  SPACES = 'spaces',
  SUB_SPACES = 'subSpaces',
}

// METHOD ENTITY

export enum METHOD_ENTITY_TYPE_ENUM {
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
  USER_CREATOR = 'userCreator',
  PERMISSION = 'permission',
  BLOCKS = 'blocks',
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
}

export enum KEY_ENTITY_INCLUDE_ENUM {
  METHOD = 'method',
  LOCK_SLOT_ACTIVITY = 'lockSlotActivity',
  LOCK_SLOT = 'lockSlot',
}

// LOCK SLOT ACTIVITY

export enum LOCK_SLOT_ACTIVITY_ENTITY_TYPE_ENUM {}

export enum LOCK_SLOT_ACTIVITY_ENTITY_RECORD_TYPE_ENUM {}

export enum LOCK_SLOT_ACTIVITY_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
}

export enum LOCK_SLOT_ACTIVITY_ENTITY_INCLUDE_ENUM {
  LOCK_SLOT = 'lockSlot',
  KEY = 'key',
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

// No includes for now.
export enum EMAIL_TEMPLATE_ENTITY_INCLUDE_ENUM {}
