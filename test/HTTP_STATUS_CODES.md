# HTTP Status Codes - Best Practices

This document defines the expected HTTP status codes for all endpoints in the tests.

## Status Code Guidelines

### 2xx Success
- **200 OK**: Successful GET, PUT, DELETE operations
- **201 Created**: Successful POST operations that create new resources

### 4xx Client Errors
- **400 Bad Request**: Validation errors, malformed requests, missing required fields
- **401 Unauthorized**: Authentication required or invalid credentials
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: Resource not found, tenant not found, missing required headers
- **409 Conflict**: Resource conflict (e.g., duplicate email)

### 5xx Server Errors
- **500 Internal Server Error**: Unexpected server errors (should not occur in tests)

## Endpoint Status Codes

### Authentication Endpoints

#### POST /api/v1/extensions/auth/login
- **200 OK**: Successful login with valid credentials
- **400 Bad Request**: 
  - Invalid email format
  - Missing required fields (email, password)
  - Empty body
- **401 Unauthorized**: 
  - Invalid credentials (wrong email/password)
  - User does not exist
- **404 Not Found**: 
  - Missing x-tenant-id header
  - Non-existent tenant

### User CRUD Endpoints

#### POST /api/v1/users (Create)
- **201 Created**: User created successfully
- **400 Bad Request**: 
  - Missing required fields (name, email, password)
  - Invalid email format
  - Invalid data format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **409 Conflict**: Duplicate email (user already exists)

#### GET /api/v1/users (List)
- **200 OK**: Users list retrieved successfully
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions

#### GET /api/v1/users/:id (Get by ID)
- **200 OK**: User retrieved successfully
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: User not found

#### GET /api/v1/users/me (Get Current User)
- **200 OK**: Current user retrieved successfully
- **401 Unauthorized**: Missing or invalid authentication token

#### PUT /api/v1/users/:id (Update)
- **200 OK**: User updated successfully
- **400 Bad Request**: 
  - Invalid email format
  - Invalid data format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: User not found

#### DELETE /api/v1/users/:id (Delete)
- **200 OK**: User deleted successfully
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Authenticated but lacks permissions
- **404 Not Found**: User not found

### Health Check Endpoints

#### GET /api/v1/extensions/health
- **200 OK**: Service is healthy

## Notes

- All endpoints that require authentication should return **401** if no token is provided
- All endpoints that require authentication should return **401** if token is invalid/expired
- **403** is used when user is authenticated but lacks specific permissions
- **404** is used for missing resources AND missing required headers (like x-tenant-id)
- **409** is preferred over **400** for duplicate/conflict scenarios, but **400** is also acceptable

