// ENTITY ENUMS.

// === COMMON ENTITY ===

export enum COMMON_ENTITY_STATUS_ENUM {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

// === USER ENTITY ===

export enum USER_ENTITY_ROLE_ENUM {
  ADMIN = 'admin', // Total control.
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
  SUB_SPACES = 'sub-spaces',
  PERMISSIONS = 'permissions',
  METHODS = 'methods',
  KEYS = 'keys',
  ACCESS = 'access',
}

// === SPACE ENTITY ===

export enum SPACE_ENTITY_TYPE_ENUM {
  ROOM = 'room',
  COMMON_AREA = 'common-area',  //commonArea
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
  SUB_SPACES = 'sub-spaces',
  SPACE_TAGS = 'space-tags',
  PERMISSIONS = 'permissions',
  METHODS = 'methods',
}

// === SUB SPACE ENTITY ===

export enum SUB_SPACE_ENTITY_TYPE_ENUM {
  DEFAULT = 'default',
  ADJACENT = 'adjacent',  // Complementary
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
  LOCK_SLOTS = 'lock-slots',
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
  SUB_SPACE = 'sub-space',
  LOCK = 'lock',
  KEYS = 'keys',
}

// === PERMISSION ENTITY ===

export enum PERMISSION_ENTITY_TYPE_ENUM {
  ACCESS = 'access',
  RESERVATION = 'reservation',
}

// === LOCK ENTITY ===

export enum LOCK_ENTITY_STATUS_ENUM {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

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
  LOCK_SLOT = 'lock-slot',
}

// === METHOD ENTITY ===

export enum METHOD_ENTITY_TYPE_ENUM {
  DATA_CARD = 'data-card',
  UID_CARD = 'uid-card',
  PASSCODE = 'passcode',
  E_KEY = 'e-key',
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

export enum KEY_ENTITY_STATUS_ENUM {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export enum KEY_ENTITY_COMMAND_ENUM {
  ADD = 'add',
  UPDATE = 'update',
  DELETE = 'delete',
}

// === GET ENTITY ===

export enum COMMON_GET_LIST_STATUS_ENUM {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ALL = 'all',
  includes = 'includes',
}

export enum COMMON_GET_LIST_SORT_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  STATUS = 'status',
}

export enum COMMON_GET_LIST_ORDER_ENUM {
  ASC = 'asc',
  DESC = 'desc',
}
