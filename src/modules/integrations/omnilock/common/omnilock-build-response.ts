// ============================================================================
// OMNILOCK API RESPONSE INTERFACES
// ============================================================================
// This file contains all response interfaces for Omnilock API endpoints.
// Organized by category: Password, Lock, Gateway, Key, Signin
// ============================================================================

// ============================================================================
// PASSWORD ENDPOINTS
// ============================================================================

/**
 * Response for creating a new password
 */
export interface PostOmnilockPasswordResponseData {
  // Success response
  data?: {
    keyboardPwdId?: number; // Generated password ID
  };

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
  keyboardPwdId?: number; // Can also come at root level
}

/**
 * Response for updating a password
 */
export interface PutOmnilockPasswordResponseData {
  // Success response
  data?: {
    errcode?: number; // 0 on success
    errmsg?: string;
    description?: string;
  };

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

/**
 * Response for deleting a password
 */
export interface DeleteOmnilockPasswordResponseData {
  // Success response
  data?: {
    errcode?: number; // 0 on success
    errmsg?: string;
    description?: string;
  };

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

/**
 * Response for getting password information
 */
export interface GetOmnilockPasswordResponseData {
  // Success response
  data?: {
    passwordId?: number;
    password?: string;
    name?: string;
    startDate?: number;
    endDate?: number;
    type?: number;
    reference?: string;
  };

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

// ============================================================================
// LOCK ENDPOINTS
// ============================================================================

/**
 * Response for renaming a lock
 */
export interface PutOmnilockLockRenameResponseData {
  // Success response
  data?: {
    errcode?: number; // 0 on success
    errmsg?: string;
    description?: string;
  };

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

/**
 * Response for unlocking a lock
 */
export interface PutOmnilockLockUnlockResponseData {
  // Success response
  data?: {
    errcode?: number; // 0 on success
    errmsg?: string;
    description?: string;
  };

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

/**
 * Response for transferring a lock
 */
export interface PutOmnilockLockTransferResponseData {
  // Success response
  data?: {
    errcode?: number; // 0 on success
    errmsg?: string;
    description?: string;
  };

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

/**
 * Response for getting lock list
 */
export interface GetOmnilockLockListResponseData {
  // Success response
  data?: {
    total?: number;
    pages?: number;
    pageNo?: number;
    pageSize?: number;
    list?: Array<{
      lockId: number;
      date: number | null;
      featureValue: string;
      electricQuantity: number;
      lockAlias: string;
      lockData: string;
      hasGateway: number;
      wirelessKeypadFeatureValue: string;
      noKeyPwd: string | null;
      lockMac: string;
      lockName: string;
      timezoneRawOffset: number | null;
    }>;
  };

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

/**
 * Response for getting lock detail information
 */
export interface GetOmnilockLockDetailResponseData {
  // Success response
  data?: {
    specialValue?: number;
    date?: string | null;
    lockAlias?: string;
    lockSound?: number;
    modelNum?: string | null;
    noKeyPwd?: string | null;
    lockMac?: string;
    privacyLock?: number;
    timezoneRawOffset?: number | null;
    lockId?: number;
    featureValue?: string;
    electricQuantity?: number;
    adminPwd?: string | null;
    hardwareRevision?: string | null;
    autoLockTime?: number;
    lockVersion?: {
      showAdminKbpwdFlag?: boolean;
      groupId?: number;
      protocolVersion?: number;
      protocolType?: number;
      orgId?: number;
      logoUrl?: string;
      scene?: number;
    };
    lockKey?: string | null;
    lockName?: string;
    resetButton?: number;
    firmwareRevision?: string | null;
    tamperAlert?: number;
  };

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

/**
 * Response for getting lock date
 */
export interface GetOmnilockLockDateResponseData {
  // Success response
  data?: {
    date?: number;
  };

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

/**
 * Response for initializing a lock
 */
export interface PostOmnilockLockInitializeResponseData {
  // Success response
  lockId?: number;
  keyId?: number;

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

// ============================================================================
// GATEWAY ENDPOINTS
// ============================================================================

/**
 * Response for renaming a gateway
 */
export interface PutOmnilockGatewayRenameResponseData {
  // Success response
  data?: {
    errcode?: number; // 0 on success
    errmsg?: string;
    description?: string;
  };

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };
}

/**
 * Response for transferring a gateway
 */
export interface PutOmnilockGatewayTransferResponseData {
  // Success response
  data?: {
    errcode?: number; // 0 on success
    errmsg?: string;
    description?: string;
  };

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };
}

/**
 * Response for getting gateway list
 */
export interface GetOmnilockGatewayListResponseData {
  // Success response
  data?: {
    list?: Array<{
      gatewayId?: number;
      gatewayMac?: string;
      gatewayName?: string;
      rssi?: number;
    }>;
    totalCount?: number;
    pageNo?: number;
    pages?: number;
  };

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}
/*
 * Response for getting omnilock key list
 */

export interface GetOmnilockKeyListResponseDto {
  // Success response
  data?: {
    total: number;
    pages: number;
    pageNo: number;
    pageSize: number;
    list: Array<{
      date: number;
      lockAlias: string;
      endDate: number;
      keyName: string;
      noKeyPwd: string;
      keyId: number;
      lockMac: string;
      timezoneRawOffset: number;
      lockId: number;
      featureValue: string;
      electricQuantity: number;
      lockData: string;
      hasGateway: number;
      wirelessKeypadFeatureValue: string;
      lockVersion: {
        groupId: string;
        protocolVersion: string;
        protocolType: string;
        orgId: string;
        scene: string;
      };
      userType: number;
      lockName: string;
      startDate: number;
      remarks: string;
      keyRight: number;
    }>;
  };

  // Error response format
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Alternative Omnilock error formats
  errcode?: number;
  errmsg?: string;
  description?: string;
}

/**
 * Response for getting gateway locks
 */
export interface GetOmnilockGatewayLocksResponseData {
  // Success response
  data?: {
    list?: Array<{
      lockId?: number;
      lockMac?: string;
      lockName?: string;
      lockAlias?: string;
      electricQuantity?: number;
      lockVersion?: {
        groupId?: string;
        protocolVersion?: string;
        protocolType?: string;
        orgId?: string;
        scene?: string;
      };
      featureValue?: string;
      timezoneRawOffset?: number;
      userType?: number;
      remarks?: string;
    }>;
    totalCount?: number;
    pageNo?: number;
    pages?: number;
  };

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

/**
 * Response for getting gateway initialization status
 */
export interface GetOmnilockGatewayInitializedResponseData {
  // Success response
  data?: {
    gatewayId?: number;
  };

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

/**
 * Response for getting gateway list by lock
 */
export interface GetOmnilockGatewayListByLockResponseDto {
  // Success response
  data?: {
    list?: Array<{
      rssi?: number;
      gatewayMac?: string;
      gatewayId?: number;
    }>;
  };

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

// ============================================================================
// KEY ENDPOINTS
// ============================================================================

/**
 * Response for sending a key
 */
export interface PutOmnilockKeySendResponseData {
  [key: string]: any;
}

/**
 * Response for deleting a key
 */
export interface DeleteOmnilockKeyDeleteResponseData {
  errcode?: number;
  errmsg?: string;
  description?: string;
}

// ============================================================================
// CLIENT ENDPOINTS
// ============================================================================

/**
 * Response for getting client hotel info
 */
export interface GetOmnilockClientHotelInfoResponseData {
  // Allow additional fields
  [key: string]: any;

  // Success response
  hotelInfo?: string;

  // Error response (standard format)
  error?: {
    statusCode?: number;
    message?: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

// ============================================================================
// CARD ENDPOINTS
// ============================================================================

/**
 * Response for adding a card
 */
export interface PostOmnilockCardAddResponseData {
  // Allow additional fields
  [key: string]: any;

  // Success response
  cardId?: number;
  cardNumber?: string;
  cardName?: string;

  // Error response (standard format)
  error?: {
    statusCode?: number;
    message?: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

/**
 * Response for deleting a card
 */
export interface DeleteOmnilockCardDeleteResponseData {
  // Allow additional fields
  [key: string]: any;

  // Success response
  success?: boolean;

  // Error response (standard format)
  error?: {
    statusCode?: number;
    message?: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

/**
 * Response for deleting a card by ID
 */
export interface DeleteOmnilockCardDeleteByIdResponseData {
  // Allow additional fields
  [key: string]: any;

  // Success response
  success?: boolean;

  // Error response (standard format)
  error?: {
    statusCode?: number;
    message?: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

/**
 * Response for getting card list
 */
export interface GetOmnilockCardListResponseData {
  // Allow additional fields
  [key: string]: any;

  // Success response
  list?: Array<{
    [key: string]: any;
    cardId?: number;
    cardNumber?: string;
    cardName?: string;
    lockId?: number;
    startDate?: number;
    endDate?: number;
    type?: number;
  }>;

  // Error response (standard format)
  error?: {
    statusCode?: number;
    message?: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

// ============================================================================
// USER ENDPOINTS
// ============================================================================

/**
 * Response for registering a user
 */
export interface PostOmnilockUserRegisterResponseData {
  // Allow additional fields
  [key: string]: any;

  // Success response
  username?: string;

  // Error response (standard format)
  error?: {
    statusCode?: number;
    message?: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

// ============================================================================
// MANAGER ENDPOINTS
// ============================================================================

/**
 * Response for getting Omnilock credentials
 */
export interface GetOmnilockCredentialsResponseData {
  // Success response
  clientId: string;
  clientSecret: string;
  username: string;
  password: string;
  access_token?: string; // Optional, only when doLogin=true
}

// ============================================================================
// SIGNIN ENDPOINTS
// ============================================================================

/**
 * Response for getting signin token
 */
export interface GetOmnilockSigninTokenResponseData {
  // Success response
  data?: {
    access_token?: string;
    token_type?: string;
    expires_in?: number;
    scope?: string;
    errcode?: number; // Can also come in data
    errmsg?: string;
    description?: string;
  };

  // Error response (standard format)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error response (alternative format)
  errcode?: number;
  errmsg?: string;
  description?: string;
}
