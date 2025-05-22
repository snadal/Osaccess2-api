/**
 * ENUM CONSTANTS.
 * Need to be sync with the enum.constant.ts in the web project.
 */

export enum THEME_ENUM {
  SYSTEM = 'system',
  LIGHT = 'light',
  DARK = 'dark',
}

export enum LANG_ENUM {
  EN = 'en',
  ES = 'es',
  IT = 'it',
  FR = 'fr',
  DE = 'de',
  ZH = 'zh',
}

// === USER ENTITY ===

export enum USER_ENTITY_ROLE_ENUM {
  // Algo superior MASTER o similar.
  ADMIN = 'admin', // Total control. A nivel de Cliente.
  DELEGATE = 'delegate', // Partial control.
  AUDITOR = 'auditor', // Only access to read data.
  ASSOCIATE = 'associate', // Only access to read own data.
  GUEST = 'guest', // No access to any data.
}

export enum USER_ENTITY_FIELDS_ENUM {
  STATUS = 'status',
  ROLE = 'role',
  NAME = 'name',
  EMAIL = 'email',
  PASSWORD = 'password',
}

export enum USER_ENTITY_INCLUDE_ENUM {
  CREATED_PERMISSIONS = 'createdPermissions',
  OWN_PERMISSIONS = 'ownPermissions',
  CREATED_METHODS = 'createdMethods',
  OWN_METHODS = 'ownMethods',
}

// === BLOCK ENTITY ===

export enum BLOCK_ENTITY_TYPE_ENUM {
  ZONE = 'zone',
  FLOOR = 'floor',
}

export enum BLOCK_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  STATUS = 'status',
  TYPE = 'type',
  NAME = 'name',
  INDEX = 'index',
  DESCRIPTION = 'description',
  BLOCK_NO = 'blockNo',
}

export enum BLOCK_ENTITY_INCLUDE_ENUM {
  SPACES = 'spaces',
  SUB_SPACES = 'subSpaces',
  PERMISSIONS = 'permissions',
  METHODS = 'methods',
  KEYS = 'keys',
  ACCESS = 'access',
}

// === SPACE ENTITY ===

export enum SPACE_ENTITY_TYPE_ENUM {
  ROOM = 'room',
  COMMON_AREA = 'commonArea',
}

export enum SPACE_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  STATUS = 'status',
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

// === SUB SPACE ENTITY ===

export enum SUB_SPACE_ENTITY_TYPE_ENUM {
  DEFAULT = 'default',
  ADJACENT = 'complementary',
}

export enum SUB_SPACE_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  STATUS = 'status',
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

// === LOCK SLOT ENTITY ===

export enum LOCK_SLOT_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  STATUS = 'status',
  NAME = 'name',
}

export enum LOCK_SLOT_ENTITY_INCLUDE_ENUM {
  SUB_SPACE = 'subSpace',
  LOCK = 'lock',
  KEYS = 'keys',
  LOCK_ACTIVITY = 'lockActivity',
}

// === PERMISSION ENTITY ===

export enum PERMISSION_ENTITY_TYPE_ENUM {
  ACCESS = 'access',
  RESERVATION = 'reservation',
}

// === LOCK ENTITY ===

export enum LOCK_ENTITY_TYPE_ENUM {
  SLIM = 'slim',
  SMARTPASS = 'smartpass',
  LOCKER = 'locker',
}

export enum LOCK_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  STATUS = 'status',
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

// === SPACE TAG ===
export enum SPACE_TAG_ENTITY_TYPE_ENUM {}

export enum SPACE_TAG_ENTITY_FIELDS_ENUM {}

export enum SPACE_TAG_ENTITY_INCLUDE_ENUM {}

// === METHOD ENTITY ===

export enum METHOD_ENTITY_TYPE_ENUM {
  DATA_CARD = 'dataCard',
  UID_CARD = 'uidCard',
  PASSCODE = 'passcode',
  E_KEY = 'eKey',
}

export enum METHOD_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  STATUS = 'status',
  TYPE = 'type',
  START_AT = 'startAt',
  END_AT = 'endAt',
}

export enum METHOD_ENTITY_INCLUDE_ENUM {
  USER_CREATOR = 'userCreator',
  USER_OWNER = 'userOwner',
  ZONES = 'zones',
  FLOORS = 'floors',
  SPACES = 'spaces',
  SUB_SPACES = 'subSpaces',
  KEYS = 'keys',
}

// === KEY ENTITY ===

export enum KEY_ENTITY_FIELDS_ENUM {}

export enum KEY_ENTITY_INCLUDE_ENUM {
  LOCK_ACTIVITY = 'lockActivity',
  LOCK_SLOT = 'lockSlot',
}

// === LOCK ACTIVITY ===

export enum LOCK_ACTIVITY_ENTITY_TYPE_ENUM {}

export enum LOCK_ACTIVITY_ENTITY_FIELDS_ENUM {}

export enum LOCK_ACTIVITY_INCLUDE_ENUM {
  LOCK_SLOT = 'lockSlot',
  KEYS = 'keys',
}

// === GET ENTITY ===

export enum COMMON_PAGINATION_SORT_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  STATUS = 'status',
}

export enum COMMON_PAGINATION_ORDER_ENUM {
  ASC = 'asc',
  DESC = 'desc',
}
