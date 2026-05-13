# HTTP Status Codes - Best Practices

This document defines the expected HTTP status codes for all endpoints in the tests, following RESTful principles and the project's standards.

## Status Code Guidelines

### 2xx Success
- **200 OK**: 
  - Successful GET operations
  - Successful PUT operations (updates)
  - Successful DELETE operations (when response body is returned)
- **201 Created**: Successful POST operations that create new resources
- **204 No Content**: 
  - Successful DELETE operations (when no response body is returned)
  - Note: Currently tests expect `200 OK` for DELETE, which is acceptable if the backend returns content

### 4xx Client Errors
- **400 Bad Request**: 
  - Validation errors
  - Malformed requests
  - Missing required fields
  - Invalid data format
  - Invalid enum values
  - Invalid ID format (when validated before existence check)
- **401 Unauthorized**: 
  - Missing authentication token
  - Invalid authentication token
  - Expired authentication token
  - Invalid credentials (login)
- **403 Forbidden**: 
  - Authenticated but lacks specific permissions
  - User exists but doesn't have required role/permissions
- **404 Not Found**: 
  - Resource not found (by ID)
  - Tenant not found (after tenant context is resolved, e.g. missing row in tenant DB)
  - Missing required headers (like x-tenant-id)
  - Invalid ID format (when existence is checked first)
  - Related resource not found (e.g., zoneId, floorId, spaceId)
- **409 Conflict**: 
  - Duplicate resource (e.g., duplicate email, duplicate name)
  - Resource conflict
  - Note: Some endpoints may return `400` for duplicates, which is also acceptable

### 5xx Server Errors
- **503 Service Unavailable**:
  - Tenant resolution / data source setup failed (e.g. unknown `x-tenant-id` subdomain when fetching tenant config from OSAdmin), as wrapped by `TenantValidationInterceptor`
- **500 Internal Server Error**: Unexpected server errors (should not occur in tests)

## General Rules

### Authentication Requirements
- All endpoints that require authentication should return **401** if:
  - No token is provided
  - Token is invalid/expired
  - Token format is incorrect

### Authorization
- **403** is used when user is authenticated but lacks specific permissions
- **401** is used when authentication is missing or invalid

### Resource Not Found
- **404** is used for:
  - Missing resources by ID
  - Missing required headers (like x-tenant-id)
  - Non-existent related resources (e.g., zoneId, floorId)

### Validation Errors
- **400** is used for:
  - Missing required fields
  - Invalid data format
  - Invalid enum values
  - Empty strings for required fields
  - Invalid email format
  - Invalid ID format (when format validation happens before existence check)

### Duplicate/Conflict
- **409 Conflict** is preferred for duplicate/conflict scenarios
- **400 Bad Request** is also acceptable for duplicates
- Tests should accept both `400` and `409` for duplicate scenarios

### Invalid IDs
- Some endpoints may return **400** or **404** for invalid IDs
- This depends on validation order:
  - Format validation first → **400**
  - Existence check first → **404**
- Tests should accept both when appropriate

## Endpoint Status Codes

### Authentication Endpoints

#### POST /v1/extensions/iam/auth/login
- **200 OK**: Successful login with valid credentials
- **400 Bad Request**: 
  - Invalid email format
  - Missing required fields (email, password)
  - Empty body
- **401 Unauthorized**: 
  - Invalid credentials (wrong email/password)
  - User does not exist
  - User account is disabled/deleted
- **404 Not Found**: 
  - Missing x-tenant-id header
  - Tenant not found in domain layer (when applicable)
- **503 Service Unavailable**:
  - Unknown or unresolvable tenant (e.g. subdomain not provisioned in OSAdmin / repository layer cannot build a data source)

### Health Check Endpoints

#### GET /v1/health
- **200 OK**: Service is healthy

### User CRUD Endpoints

#### POST /v1/users (Create)
- **201 Created**: User created successfully
- **400 Bad Request**: 
  - Missing required fields (name, email, password for non-GUEST roles)
  - Invalid email format
  - Invalid data format
  - Invalid role enum
  - Invalid extension enum
  - Empty name
  - Email provided without password (for non-GUEST roles)
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **409 Conflict**: Duplicate email (user already exists)
  - Note: May also return `400` for duplicates

#### GET /v1/users (List)
- **200 OK**: Users list retrieved successfully
- **400 Bad Request**: Invalid pagination parameters (page < 1, limit < 0)
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions

#### GET /v1/users/:id (Get by ID)
- **200 OK**: User retrieved successfully
- **400 Bad Request**: Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: User not found

#### GET /v1/users/me (Get Current User)
- **200 OK**: Current user retrieved successfully
- **401 Unauthorized**: Missing or invalid authentication token

#### PUT /v1/users/:id (Update)
- **200 OK**: User updated successfully
- **400 Bad Request**: 
  - Invalid email format
  - Invalid data format
  - Invalid extension enum
  - Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: User not found

#### PUT /v1/users/:id/password (Change Password)
- **200 OK**: Password changed successfully
- **400 Bad Request**: 
  - Missing required fields (currentPassword, newPassword)
  - Invalid password format
  - Current password incorrect
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: User not found

#### DELETE /v1/users/:id (Delete)
- **200 OK**: User deleted successfully
- **400 Bad Request**: Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: User not found

### Profile CRUD Endpoints

#### POST /v1/profiles (Create)
- **201 Created**: Profile created successfully
- **400 Bad Request**: 
  - Missing required fields (name)
  - Empty name
  - Invalid spaceIds (non-existent spaces)
  - Invalid userIds (non-existent users)
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **409 Conflict**: Duplicate name
  - Note: May also return `400` for duplicates

#### GET /v1/profiles (List)
- **200 OK**: Profiles list retrieved successfully
- **400 Bad Request**: Invalid pagination parameters
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions

#### GET /v1/profiles/:id (Get by ID)
- **200 OK**: Profile retrieved successfully
- **400 Bad Request**: Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Profile not found

#### PUT /v1/profiles/:id (Update)
- **200 OK**: Profile updated successfully
- **400 Bad Request**: 
  - Empty name
  - Invalid spaceIds (non-existent spaces)
  - Invalid userIds (non-existent users)
  - Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Profile not found
- **409 Conflict**: Duplicate name (when updating to existing name)
  - Note: May also return `400` for duplicates

#### DELETE /v1/profiles/:id (Delete)
- **200 OK**: Profile deleted successfully
- **400 Bad Request**: Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Profile not found

### Role CRUD Endpoints

#### POST /v1/roles (Create)
- **201 Created**: Role created successfully
- **400 Bad Request**: 
  - Missing required fields (name)
  - Empty name
  - Invalid userIds (non-existent users)
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **409 Conflict**: Duplicate name
  - Note: May also return `400` for duplicates

#### GET /v1/roles (List)
- **200 OK**: Roles list retrieved successfully
- **400 Bad Request**: Invalid pagination parameters
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions

#### GET /v1/roles/:id (Get by ID)
- **200 OK**: Role retrieved successfully
- **400 Bad Request**: Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Role not found

#### PUT /v1/roles/:id (Update)
- **200 OK**: Role updated successfully
- **400 Bad Request**: 
  - Empty name
  - Invalid userIds (non-existent users)
  - Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Role not found
- **409 Conflict**: Duplicate name (when updating to existing name)
  - Note: May also return `400` for duplicates

#### DELETE /v1/roles/:id (Delete)
- **200 OK**: Role deleted successfully
- **400 Bad Request**: Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Role not found

### Zone CRUD Endpoints

#### POST /v1/zones (Create)
- **201 Created**: Zone created successfully
- **400 Bad Request**: 
  - Missing required fields (name)
  - Empty name
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **409 Conflict**: Duplicate name
  - Note: May also return `400` for duplicates

#### GET /v1/zones (List)
- **200 OK**: Zones list retrieved successfully
- **400 Bad Request**: Invalid pagination parameters
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions

#### GET /v1/zones/:id (Get by ID)
- **200 OK**: Zone retrieved successfully
- **400 Bad Request**: Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Zone not found

#### PUT /v1/zones/:id (Update)
- **200 OK**: Zone updated successfully
- **400 Bad Request**: 
  - Empty name
  - Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Zone not found

#### DELETE /v1/zones/:id (Delete)
- **200 OK**: Zone deleted successfully
- **400 Bad Request**: Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Zone not found

### Floor CRUD Endpoints

#### POST /v1/floors (Create)
- **201 Created**: Floor created successfully
- **400 Bad Request**: 
  - Missing required fields (zoneId, name)
  - Empty name
  - Invalid zoneId format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Zone not found (invalid zoneId)
  - Note: May also return `400` or `422` for invalid zoneId

#### GET /v1/floors (List)
- **200 OK**: Floors list retrieved successfully
- **400 Bad Request**: Invalid pagination parameters
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions

#### GET /v1/floors/:id (Get by ID)
- **200 OK**: Floor retrieved successfully
- **400 Bad Request**: Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Floor not found

#### PUT /v1/floors/:id (Update)
- **200 OK**: Floor updated successfully
- **400 Bad Request**: 
  - Empty name
  - Invalid zoneId format
  - Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: 
  - Floor not found
  - Zone not found (invalid zoneId)
  - Note: May also return `400` or `422` for invalid zoneId

#### DELETE /v1/floors/:id (Delete)
- **200 OK**: Floor deleted successfully
- **400 Bad Request**: Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Floor not found

### Space CRUD Endpoints

#### POST /v1/spaces (Create)
- **201 Created**: Space created successfully
- **400 Bad Request**: 
  - Missing required fields (floorId, type, code)
  - Invalid type enum (must be 'room' or 'commonArea')
  - Invalid floorId format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Floor not found (invalid floorId)
  - Note: May also return `400` for invalid floorId

#### GET /v1/spaces (List)
- **200 OK**: Spaces list retrieved successfully
- **400 Bad Request**: Invalid pagination parameters
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions

#### GET /v1/spaces/:id (Get by ID)
- **200 OK**: Space retrieved successfully
- **400 Bad Request**: Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Space not found

#### PUT /v1/spaces/:id (Update)
- **200 OK**: Space updated successfully
- **400 Bad Request**: 
  - Invalid type enum
  - Invalid floorId format
  - Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: 
  - Space not found
  - Floor not found (invalid floorId)
  - Note: May return `400` or `404` depending on validation order

#### DELETE /v1/spaces/:id (Delete)
- **200 OK**: Space deleted successfully
- **400 Bad Request**: Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Space not found

### SubSpace CRUD Endpoints

#### POST /v1/sub-spaces (Create)
- **201 Created**: SubSpace created successfully
- **400 Bad Request**: 
  - Missing required fields (spaceId, type, code)
  - Invalid type enum
  - Invalid spaceId format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Space not found (invalid spaceId)
  - Note: May also return `400` for invalid spaceId

#### GET /v1/sub-spaces (List)
- **200 OK**: SubSpaces list retrieved successfully
- **400 Bad Request**: Invalid pagination parameters
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions

#### GET /v1/sub-spaces/:id (Get by ID)
- **200 OK**: SubSpace retrieved successfully
- **400 Bad Request**: Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: SubSpace not found

#### PUT /v1/sub-spaces/:id (Update)
- **200 OK**: SubSpace updated successfully
- **400 Bad Request**: 
  - Invalid type enum
  - Invalid spaceId format
  - Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: 
  - SubSpace not found
  - Space not found (invalid spaceId)

#### DELETE /v1/sub-spaces/:id (Delete)
- **200 OK**: SubSpace deleted successfully
- **400 Bad Request**: Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: SubSpace not found

### LockSlot CRUD Endpoints

#### POST /v1/lock-slots (Create)
- **201 Created**: LockSlot created successfully
- **400 Bad Request**: 
  - Missing required fields
  - Invalid data format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Related resource not found

#### GET /v1/lock-slots (List)
- **200 OK**: LockSlots list retrieved successfully
- **400 Bad Request**: Invalid pagination parameters
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions

#### GET /v1/lock-slots/:id (Get by ID)
- **200 OK**: LockSlot retrieved successfully
- **400 Bad Request**: Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: LockSlot not found

#### PUT /v1/lock-slots/:id (Update)
- **200 OK**: LockSlot updated successfully
- **400 Bad Request**: Invalid data format or invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: LockSlot not found

#### DELETE /v1/lock-slots/:id (Delete)
- **200 OK**: LockSlot deleted successfully
- **400 Bad Request**: Invalid ID format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: LockSlot not found

## Query Parameters

### Pagination
- **page**: Must be >= 1, defaults to 1
- **limit**: Must be > 0, defaults to system default
- **400 Bad Request**: Returned for invalid pagination (page < 1, limit < 0)

### Filtering
- **ids**: Comma-separated list of IDs
- **roles**: Filter by roles (for users)
- **extensions**: Filter by extensions (for users)
- **types**: Filter by types (for spaces/subspaces)
- **name**: Filter by name (for zones/floors)

### Relations
- **includeRelations**: Include related resources (e.g., `includeRelations=spaces&includeRelations=users`)
- **includeNestedChildren**: Include nested children (e.g., zones with floors and spaces)
- **includeDeleted**: Include soft-deleted resources

## Best Practices

1. **Consistency**: Always use the same status codes for the same scenarios across all endpoints
2. **Validation Order**: Validate format before existence when possible (returns 400 before 404)
3. **Error Messages**: Include descriptive error messages in response body
4. **Idempotency**: PUT and DELETE operations should be idempotent
5. **Content-Type**: Always use `application/json` for request/response bodies
6. **Headers**: Always require `x-tenant-id` header (except for health check)
7. **Authentication**: Always require `Authorization: Bearer <token>` header for protected endpoints

## Notes

### DELETE Status Code (200 vs 204)

**Recommendation: `200 OK`** ✅

- **Reason**: The backend returns content in the DELETE response (`{ data: { message: '...' } }`)
- **HTTP Standard**: When DELETE returns content, `200 OK` is the correct code
- **RESTful**: `204 No Content` would be more appropriate only if there is NO content in the response
- **Conclusion**: `200 OK` is the appropriate code for this project

### Duplicate Handling (400 vs 409)

**Recommendation: `409 Conflict`** ✅

- **Reason**: The backend uses `ConflictException` (409) for duplicates via `checkConflictByFieldName`
- **HTTP Standard**: `409 Conflict` is the specific code for resource conflicts (RFC 7231)
- **400 vs 409**:
  - `400 Bad Request`: Format/data validation errors
  - `409 Conflict`: Resource already exists (duplicate)
- **Conclusion**: Use `409 Conflict` for duplicates. If some endpoints return `400`, it's acceptable but not ideal.

### Invalid ID Handling (400 vs 404)

**Recommendation: Validate format first → `400`, then existence → `404`** ✅

**Recommended order:**
1. **Validate ID format** (UUID, number, etc.) → `400 Bad Request` if invalid
2. **Check resource existence** → `404 Not Found` if not found

**Examples:**
- ID with invalid format (e.g., "abc", "invalid-uuid") → `400 Bad Request`
- ID with valid format but resource doesn't exist (e.g., valid UUID but not in DB) → `404 Not Found`
- Malformed ID in URL (e.g., special characters) → `400 Bad Request`

**Conclusion**: 
- Invalid format → `400`
- Valid format but doesn't exist → `404`
- Tests may accept both only if validation order is unclear

### Related Resource Validation (400 vs 404 vs 422)

**Recommendation: `404 Not Found`** ✅

**Scenarios:**
- **zoneId, floorId, spaceId, etc. doesn't exist** → `404 Not Found`
  - Reason: The related resource doesn't exist in the system
- **Invalid format of related ID** → `400 Bad Request`
  - Reason: Format validation error
- **422 Unprocessable Entity**: Not used in this project
  - This code is used when syntax is correct but semantics are not (e.g., future date in birth date field)

**Conclusion**: 
- Related ID with invalid format → `400`
- Related ID with valid format but resource doesn't exist → `404`
- Don't use `422` unless necessary for specific semantic cases

### Empty Body Updates

**Recommendation: `200 OK` with existing resource** ✅

- PUT with empty body `{}` should return `200 OK` with the resource unchanged
- This allows partial updates without affecting unspecified fields
- This is the standard RESTful behavior for partial updates

---

## Summary of Appropriate Status Codes

| Scenario | Appropriate Code | Reason |
|----------|------------------|--------|
| Successful DELETE (with content) | `200 OK` | Backend returns confirmation message |
| Successful DELETE (without content) | `204 No Content` | More RESTful, but doesn't apply here |
| Duplicate resource | `409 Conflict` | Specific code for conflicts |
| ID with invalid format | `400 Bad Request` | Validation error |
| Valid ID but resource doesn't exist | `404 Not Found` | Resource not found |
| Related resource doesn't exist | `404 Not Found` | Related resource not found |
| Format validation failed | `400 Bad Request` | Data validation error |
| Update with empty body | `200 OK` | Standard RESTful behavior |