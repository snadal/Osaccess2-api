// ENTITY ENUMS.

// COMMON ENTITY ENUMS.

export enum COMMON_ENTITY_STATUS_ENUM {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

// USER ENTITY ENUMS.

export enum USER_ENTITY_ROLE_ENUM {
  ADMIN = 'admin', // Total control.
  DELEGATE = 'delegate', // Partial control.
  AUDITOR = 'auditor', // Only access to read data.
  ASSOCIATE = 'associate', // Only access to read own data.
  GUEST = 'guest', // No access to any data.
}

// BLOCK ENTITY ENUMS.

export enum BLOCK_ENTITY_TYPE_ENUM {
  ZONE = 'zone',
  FLOOR = 'floor',
}

export enum BLOCK_ENTITY_INCLUDE_ENUM {
  SPACES = 'spaces',
  SUB_SPACES = 'sub-spaces',
  PERMISSIONS = 'permissions',
  METHODS = 'methods',
  KEYS = 'keys',
  ACCESS = 'access',
}

// SPACE ENTITY ENUMS.

export enum SPACE_ENTITY_TYPE_ENUM {
  ROOM = 'room',
  COMMON_AREA = 'common-area',
}

// METHOD ENTITY ENUMS.

// PERMISSION ENTITY ENUMS.

export enum PERMISSION_ENTITY_TYPE_ENUM {
  ACCESS = 'access',
  RESERVATION = 'reservation',
}

// GET LIST ENUMS.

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

//

export enum LOCK_ENTITY_STATUS_ENUM {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

export enum LOCK_ENTITY_TYPE_ENUM {
  SLIM = 'slim',
  SMARTPASS = 'smartpass',
  LOCKER = 'locker',
}

export enum METHOD_ENTITY_TYPE_ENUM {
  DATA_CARD = 'data-card',
  UID_CARD = 'uid-card',
  PASSCODE = 'passcode',
  E_KEY = 'e-key',
}

export enum SUB_SPACE_ENTITY_TYPE_ENUM {
  DEFAULT = 'default',
  ADJACENT = 'adjacent',
}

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
