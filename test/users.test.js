/**
 * ============================================================================
 * USERS E2E TEST SUITE - INDEX
 * ============================================================================
 * 
 * This test suite provides comprehensive end-to-end testing for User CRUD
 * operations, authentication, and validation edge cases.
 * 
 * TEST STRUCTURE:
 * ===============
 * 
 * SETUP PHASE:
 * ------------
 * - POST /api/v1/extensions/auth/login - Admin Login for CRUD Operations
 * 
 * SECTION 1: USER CRUD TESTS
 * ---------------------------
 * CREATE OPERATIONS:
 * - POST /api/v1/users - Create User (Success)
 * - POST /api/v1/users - Create User (Missing Name) (400)
 * - POST /api/v1/users - Create User (Empty Name) (400)
 * - POST /api/v1/users - Create User (Invalid Role) (400)
 * - POST /api/v1/users - Create User (Invalid Extension) (400)
 * - POST /api/v1/users - Create User (Invalid Email) (400)
 * - POST /api/v1/users - Create User (Duplicate Email) (409/400)
 * - POST /api/v1/users - Create User (All Fields)
 * - POST /api/v1/users - Create User (GUEST Role, No Email/Password)
 * - POST /api/v1/users - Create User (Missing Email/Password for Non-GUEST) (400)
 * - POST /api/v1/users - Create Multiple Users
 * 
 * READ OPERATIONS:
 * - GET /api/v1/users/:id - Get User by ID (Success)
 * - GET /api/v1/users/:id - Get User (Invalid ID Format) (400)
 * - GET /api/v1/users/:id - Get User by ID (Not Found) (404)
 * - GET /api/v1/users - List Users (Success)
 * - GET /api/v1/users - List Users (With Pagination)
 * - GET /api/v1/users - List Users (Filtered by Roles)
 * - GET /api/v1/users - List Users (Filtered by Extensions)
 * - GET /api/v1/users - List Users (Filtered by IDs)
 * - GET /api/v1/users - List Users (includeDeleted = true)
 * - GET /api/v1/users - List Users (Combined Filters)
 * 
 * UPDATE OPERATIONS:
 * - PUT /api/v1/users/:id - Update User (Success)
 * - PUT /api/v1/users/:id - Update User (Invalid ID) (404)
 * - PUT /api/v1/users/:id - Update User (Invalid Email) (400)
 * - PUT /api/v1/users/:id - Update User (Change Role)
 * - PUT /api/v1/users/:id - Update User (Change Extension)
 * - PUT /api/v1/users/:id - Update User (Change Password)
 * - PUT /api/v1/users/:id - Update User (Multiple Fields)
 * - PUT /api/v1/users/:id - Update User (Empty Body)
 * - PUT /api/v1/users/:id - Update User (Invalid Role) (400)
 * - PUT /api/v1/users/:id - Update User (Invalid Extension) (400)
 * 
 * AUTHENTICATION TESTS:
 * - POST /api/v1/users - Create User without Token (401)
 * - GET /api/v1/users/:id - Get User without Token (401)
 * 
 * SECTION 2: AUTHENTICATION TESTS
 * --------------------------------
 * - POST /api/v1/extensions/auth/login - Login with Created User (Success)
 * - POST /api/v1/extensions/auth/login - Login with Wrong Password (401)
 * - POST /api/v1/extensions/auth/login - Login with Wrong Email (401)
 * - GET /api/v1/users/me - Get Current User with Token (Success)
 * - GET /api/v1/users/me - Get Current User without Token (401)
 * - GET /api/v1/users/me - Get Current User with Invalid Token (401)
 * - PUT /api/v1/users/:id - Update User with Token (Success)
 * - DELETE /api/v1/users/:id - Delete User (Success)
 * - POST /api/v1/extensions/auth/login - Login with Deleted User (401)
 * - GET /api/v1/users/:id - Get Deleted User (404)
 * 
 * SECTION 3: VALIDATION EDGE CASES
 * ---------------------------------
 * - GET /api/v1/users - List Users (Invalid Pagination) (400)
 * - PUT /api/v1/users/:id - Update User (Invalid ID Format) (400)
 * - DELETE /api/v1/users/:id - Delete User (Invalid ID Format) (400)
 * - DELETE /api/v1/users/:id - Delete User (Not Found) (404)
 * - DELETE /api/v1/users/:id - Delete User without Token (401)
 * - PUT /api/v1/users/:id - Update User without Token (401)
 * - GET /api/v1/users - List Users without Token (401)
 * 
 * ============================================================================
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');

const { log, logTest, logPass, logFail, makeRequest, printSummary, printHeader, exit, handleFatalError } = createTestContext();

const DEFAULT_EXTENSION = 'STAFF_MANAGEMENT';

// Helper to get auth token
async function login(email, password, tenantId = 'alex') {
  const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
    headers: { 'x-tenant-id': tenantId },
    body: { email, password },
  });
  return response.body.accessToken;
}

async function runTests() {
  printHeader('Users CRUD and Auth E2E Tests');

  let createdUserId = null;
  let testUserEmail = `test-${Date.now()}@example.com`;
  let testUserPassword = 'TestPassword123!';
  let authToken = null;
  let adminToken = null; // Token for admin operations
  const createdUserIds = []; // Track all created user IDs for cleanup

  // ==========================================
  // INITIAL LOGIN: Get admin token for CRUD operations
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SETUP] Initial Admin Login', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  logTest('POST /api/v1/extensions/auth/login - Admin Login for CRUD Operations');
  try {
    const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
      },
    });

    if (response.status === 200 && response.body.accessToken) {
      adminToken = response.body.accessToken;
      logPass('Admin login successful, token obtained for CRUD operations');
    } else {
      logFail('Admin login', `Status: ${response.status}, Body: ${JSON.stringify(response.body)}`);
      log('\n[ERROR] Cannot proceed with CRUD tests without admin token', 'red');
      process.exit(1);
    }
  } catch (error) {
    logFail('Admin login', error.message);
    log('\n[ERROR] Cannot proceed with CRUD tests without admin token', 'red');
    process.exit(1);
  }

  // ==========================================
  // SECTION 1: USER CRUD TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] User CRUD Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 1: Create user - Success
  logTest('POST /api/v1/users - Create User (Success)');
  try {
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        extension: DEFAULT_EXTENSION,
        name: 'Test User',
        email: testUserEmail,
        password: testUserPassword,
        hasOSAccessAccount: true, // Enable account for login
      },
    });

    if (response.status === 201) {
      if (response.body.data && response.body.data.id) {
        createdUserId = response.body.data.id;
        createdUserIds.push(createdUserId);
        logPass(`User created successfully with ID: ${createdUserId}`);
      } else {
        logFail('Create user', 'Response missing user ID');
      }
    } else {
      logFail('Create user', `Expected 201 Created, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create user', error.message);
  }

  // Test 2: Create user - Missing required fields
  logTest('POST /api/v1/users - Create User (Missing Name)');
  try {
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        extension: DEFAULT_EXTENSION,
        email: 'missing-name@example.com',
        password: 'Password123!',
      },
    });

    if (response.status === 400) {
      logPass('Fails when name is missing');
    } else {
      logFail('Create user without name', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create user without name', error.message);
  }

  // Test 2.1: Create user - Empty name
  logTest('POST /api/v1/users - Create User (Empty Name)');
  try {
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        extension: DEFAULT_EXTENSION,
        name: '',
        email: `empty-name-${Date.now()}@example.com`,
        password: 'Password123!',
      },
    });

    if (response.status === 400) {
      logPass('Fails when name is empty string');
    } else {
      logFail('Create user with empty name', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create user with empty name', error.message);
  }

  // Test 2.2: Create user - Invalid role enum
  logTest('POST /api/v1/users - Create User (Invalid Role)');
  try {
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        extension: DEFAULT_EXTENSION,
        name: 'Test User',
        email: `invalid-role-${Date.now()}@example.com`,
        password: 'Password123!',
        role: 'INVALID_ROLE',
      },
    });

    if (response.status === 400) {
      logPass('Fails with invalid role enum');
    } else {
      logFail('Create user with invalid role', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create user with invalid role', error.message);
  }

  // Test 2.3: Create user - Invalid extension enum
  logTest('POST /api/v1/users - Create User (Invalid Extension)');
  try {
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        name: 'Test User',
        email: `invalid-ext-${Date.now()}@example.com`,
        password: 'Password123!',
        extension: 'INVALID_EXTENSION',
      },
    });

    if (response.status === 400) {
      logPass('Fails with invalid extension enum');
    } else {
      logFail('Create user with invalid extension', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create user with invalid extension', error.message);
  }

  // Test 2.4: Create user - OSAccess account without password (should fail)
  logTest('POST /api/v1/users - Create User (hasOSAccessAccount = true, Missing Password)');
  try {
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        extension: DEFAULT_EXTENSION,
        name: 'OSAccess Without Password',
        email: `osaccess-nopass-${Date.now()}@example.com`,
        hasOSAccessAccount: true,
      },
    });

    if (response.status === 400) {
      logPass('Fails when hasOSAccessAccount is true and password is missing');
    } else {
      logFail(
        'Create user (hasOSAccessAccount=true, missing password)',
        `Expected 400, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail(
      'Create user (hasOSAccessAccount=true, missing password)',
      error.message,
    );
  }

  // Test 2.6: Create user - OSAccess account without email (should fail)
  logTest('POST /api/v1/users - Create User (hasOSAccessAccount = true, Missing Email)');
  try {
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        extension: DEFAULT_EXTENSION,
        name: 'OSAccess Without Email',
        password: 'Password123!',
        hasOSAccessAccount: true,
      },
    });

    if (response.status === 400) {
      logPass('Fails when hasOSAccessAccount is true and email is missing');
    } else {
      logFail(
        'Create user (hasOSAccessAccount=true, missing email)',
        `Expected 400, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail(
      'Create user (hasOSAccessAccount=true, missing email)',
      error.message,
    );
  }

  // Test 2.4: Create user - Email only without OSAccess account (allowed)
  logTest('POST /api/v1/users - Create User (Email Only, hasOSAccessAccount = false)');
  try {
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        extension: DEFAULT_EXTENSION,
        name: 'Email Only User',
        email: `email-only-${Date.now()}@example.com`,
        hasOSAccessAccount: false,
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdUserIds.push(response.body.data.id);
      logPass('User created successfully with email only when hasOSAccessAccount is false');
    } else {
      logFail(
        'Create user (email only, hasOSAccessAccount=false)',
        `Expected 201, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Create user (email only, hasOSAccessAccount=false)', error.message);
  }

  // Test 2.5: Create user - OSAccess account without password (should fail)
  logTest('POST /api/v1/users - Create User (hasOSAccessAccount = true, Missing Password)');
  try {
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        extension: DEFAULT_EXTENSION,
        name: 'OSAccess Without Password',
        email: `osaccess-nopass-${Date.now()}@example.com`,
        hasOSAccessAccount: true,
      },
    });

    if (response.status === 400) {
      logPass('Fails when hasOSAccessAccount is true and password is missing');
    } else {
      logFail(
        'Create user (hasOSAccessAccount=true, missing password)',
        `Expected 400, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail(
      'Create user (hasOSAccessAccount=true, missing password)',
      error.message,
    );
  }

  // Test 3: Create user - Invalid email format
  logTest('POST /api/v1/users - Create User (Invalid Email)');
  try {
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        extension: DEFAULT_EXTENSION,
        name: 'Test User',
        email: 'invalid-email',
        password: 'Password123!',
      },
    });

    if (response.status === 400) {
      logPass('Fails with invalid email format');
    } else {
      logFail('Create user with invalid email', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create user with invalid email', error.message);
  }

  // Test 4: Create user - Duplicate email
  logTest('POST /api/v1/users - Create User (Duplicate Email)');
  try {
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        extension: DEFAULT_EXTENSION,
        name: 'Another User',
        email: testUserEmail, // Same email as created user
        password: 'Password123!',
      },
    });

    if (response.status === 409) {
      logPass('Fails with duplicate email (409 Conflict)');
    } else if (response.status === 400) {
      logPass('Fails with duplicate email (400 Bad Request)');
    } else {
      logFail('Create user with duplicate email', `Expected 400 or 409, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create user with duplicate email', error.message);
  }

  // Test 5: Get user by ID - Success
  if (createdUserId) {
    logTest('GET /api/v1/users/:id - Get User by ID (Success)');
    try {
      const response = await makeRequest('GET', `/api/v1/users/${createdUserId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.id === createdUserId) {
        logPass(`User retrieved successfully with ID: ${createdUserId}`);
      } else {
        logFail('Get user by ID', `Expected 200 with user data, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get user by ID', error.message);
    }
  }

  // Test 5.1: Get user by ID - With invalid ID format
  logTest('GET /api/v1/users/:id - Get User (Invalid ID Format)');
  try {
    const response = await makeRequest('GET', '/api/v1/users/invalid-id', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 400) {
      logPass('Fails with invalid ID format');
    } else {
      logFail('Get user with invalid ID format', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get user with invalid ID format', error.message);
  }

  // Test 6: Get user by ID - Not found
  logTest('GET /api/v1/users/:id - Get User by ID (Not Found)');
  try {
    const response = await makeRequest('GET', '/api/v1/users/999999', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 404) {
      logPass('Returns 404 for non-existent user');
    } else {
      logFail('Get non-existent user', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent user', error.message);
  }

  // Test 7: List users - Success
  logTest('GET /api/v1/users - List Users (Success)');
  try {
    const response = await makeRequest('GET', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`Users list retrieved successfully (${response.body.data.length} users)`);
    } else {
      logFail('List users', `Expected 200 with array, received ${response.status}`);
    }
  } catch (error) {
    logFail('List users', error.message);
  }

  // Test 8: List users - With pagination
  logTest('GET /api/v1/users - List Users (With Pagination)');
  try {
    const response = await makeRequest('GET', '/api/v1/users?page=1&limit=5', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 200) {
      logPass('Users list with pagination retrieved successfully');
    } else {
      logFail('List users with pagination', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List users with pagination', error.message);
  }

  // Test 8.1: Create user with all fields
  logTest('POST /api/v1/users - Create User (All Fields)');
  try {
    const fullUserEmail = `fulluser-${Date.now()}@example.com`;
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        name: 'Full User',
        email: fullUserEmail,
        password: 'Password123!',
        phoneNumber: '+1234567890',
        extension: 'HOTEL_MANAGEMENT',
        hasOSAccessAccount: true,
        hasUpkeyAccount: false,
        hasRentandpassAccount: true,
      },
    });

    if (response.status === 201 && response.body.data) {
      const user = response.body.data;
      if (user.id) {
        createdUserIds.push(user.id);
      }
      if (user.name === 'Full User' && user.email === fullUserEmail && user.phoneNumber === '+1234567890') {
        logPass('User created with all fields successfully');
      } else {
        logFail('Create user with all fields', 'Not all fields set correctly');
      }
    } else {
      logFail('Create user with all fields', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create user with all fields', error.message);
  }

  // Test 8.2: Create user - GUEST (no email/password required, has extension)
  logTest('POST /api/v1/users - Create User (GUEST - No Email/Password, With Extension)');
  try {
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        name: `Guest User ${Date.now()}`, // Unique name to avoid conflicts
        extension: 'HOTEL_MANAGEMENT', // GUEST users typically have extension
        // No email or password - allowed for GUEST users
      },
    });

    if (response.status === 201 && response.body.data) {
      const user = response.body.data;
      if (user.id) {
        createdUserIds.push(user.id);
      }
      if (user.name && user.extension === 'HOTEL_MANAGEMENT' && !user.email) {
        logPass('GUEST user created successfully without email/password');
      } else {
        logFail('Create GUEST user', 'User created but fields not set correctly');
      }
    } else {
      logFail('Create GUEST user', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create GUEST user', error.message);
  }

  // Test 8.3: Create user - Email without password (allowed when hasOSAccessAccount = false)
  logTest('POST /api/v1/users - Create User (Email Without Password, hasOSAccessAccount = false)');
  try {
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        extension: DEFAULT_EXTENSION,
        name: 'User With Email But No Password',
        email: `no-password-${Date.now()}@example.com`,
        hasOSAccessAccount: false,
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdUserIds.push(response.body.data.id);
      logPass(
        'User created successfully with email but no password when hasOSAccessAccount is false',
      );
    } else {
      logFail(
        'Create user with email but no password (hasOSAccessAccount=false)',
        `Expected 201, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail(
      'Create user with email but no password (hasOSAccessAccount=false)',
      error.message,
    );
  }

  // Test 8.4: Create multiple users
  logTest('POST /api/v1/users - Create Multiple Users');
  try {
    let created = 0;
    for (let i = 0; i < 2; i++) {
      const response = await makeRequest('POST', '/api/v1/users', {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          extension: DEFAULT_EXTENSION,
          name: `Multi User ${i}`,
          email: `multiuser-${Date.now()}-${i}@example.com`,
          password: 'Password123!',
        },
      });
      if (response.status === 201 && response.body.data && response.body.data.id) {
        createdUserIds.push(response.body.data.id);
        created++;
      }
    }
    if (created === 2) {
      logPass(`Created 2 users successfully`);
    } else {
      logFail('Create multiple users', `Expected 2, created ${created}`);
    }
  } catch (error) {
    logFail('Create multiple users', error.message);
  }

  // Test 8.5: List users - Filtered by roles
  logTest('GET /api/v1/users - List Users (Filtered by Roles)');
  try {
    const response = await makeRequest('GET', '/api/v1/users?roles=GUEST&roles=ASSOCIATE', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass('Users filtered by roles retrieved successfully');
    } else {
      logFail('List users by roles', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List users by roles', error.message);
  }

  // Test 8.6: List users - Filtered by extensions
  logTest('GET /api/v1/users - List Users (Filtered by Extensions)');
  try {
    const response = await makeRequest('GET', '/api/v1/users?extensions=HOTEL_MANAGEMENT', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass('Users filtered by extensions retrieved successfully');
    } else {
      logFail('List users by extensions', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List users by extensions', error.message);
  }

  // Test 8.7: List users - Filtered by IDs
  if (createdUserId) {
    logTest('GET /api/v1/users - List Users (Filtered by IDs)');
    try {
      const response = await makeRequest('GET', `/api/v1/users?ids=${createdUserId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('Users filtered by IDs retrieved successfully');
      } else {
        logFail('List users by IDs', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List users by IDs', error.message);
    }
  }

  // Test 8.8: List users - With includeDeleted
  logTest('GET /api/v1/users - List Users (includeDeleted = true)');
  try {
    const response = await makeRequest('GET', '/api/v1/users?includeDeleted=true', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass('Users list with deleted items retrieved successfully');
    } else {
      logFail('List users with includeDeleted', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List users with includeDeleted', error.message);
  }

  // Test 8.9: List users - With combined filters
  logTest('GET /api/v1/users - List Users (Combined Filters)');
  try {
    const response = await makeRequest('GET', '/api/v1/users?roles=GUEST&page=1&limit=5', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass('Users with combined filters retrieved successfully');
    } else {
      logFail('List users with combined filters', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List users with combined filters', error.message);
  }

  // Test 9: Update user - Success
  if (createdUserId) {
    logTest('PUT /api/v1/users/:id - Update User (Success)');
    try {
      const response = await makeRequest('PUT', `/api/v1/users/${createdUserId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          name: 'Updated Test User',
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.name === 'Updated Test User') {
        logPass('User updated successfully');
      } else {
        logFail('Update user', `Expected 200 with updated data, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update user', error.message);
    }
  }

  // Test 10: Update user - Invalid ID
  logTest('PUT /api/v1/users/:id - Update User (Invalid ID)');
  try {
    const response = await makeRequest('PUT', '/api/v1/users/999999', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        name: 'Updated Name',
      },
    });

    if (response.status === 404) {
      logPass('Returns 404 when updating non-existent user');
    } else {
      logFail('Update non-existent user', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent user', error.message);
  }

  // Test 11: Update user - Invalid email format
  if (createdUserId) {
    logTest('PUT /api/v1/users/:id - Update User (Invalid Email)');
    try {
      const response = await makeRequest('PUT', `/api/v1/users/${createdUserId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          email: 'invalid-email-format',
        },
      });

      if (response.status === 400) {
        logPass('Fails with invalid email format');
      } else {
        logFail('Update user with invalid email', `Expected 400, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update user with invalid email', error.message);
    }
  }

  // Test 11.1: Update user - Change role (SKIPPED - Roles will be tested separately)
  // Roles are now IDs, not enum values. This test will be added when role tests are implemented.

  // Test 11.2: Update user - Change extension
  if (createdUserId) {
    logTest('PUT /api/v1/users/:id - Update User (Change Extension)');
    try {
      const response = await makeRequest('PUT', `/api/v1/users/${createdUserId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          extension: 'HOTEL_MANAGEMENT',
        },
      });

      if (response.status === 200) {
        logPass('User extension updated successfully');
      } else {
        logFail('Update user extension', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update user extension', error.message);
    }
  }

  // Test 11.3: Update user - Change password (using dedicated endpoint)
  if (createdUserId) {
    logTest('PUT /api/v1/users/:id/password - Change User Password');
    try {
      const response = await makeRequest('PUT', `/api/v1/users/${createdUserId}/password`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          currentPassword: testUserPassword, // Current password for verification
          newPassword: 'NewPassword123!',
        },
      });

      if (response.status === 200) {
        logPass('User password updated successfully using dedicated endpoint');
        // Update testUserPassword for subsequent login tests
        testUserPassword = 'NewPassword123!';
      } else {
        logFail('Update user password', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update user password', error.message);
    }
  }

  // Test 11.4: Update user - Multiple fields at once
  if (createdUserId) {
    logTest('PUT /api/v1/users/:id - Update User (Multiple Fields)');
    try {
      const newEmail = `updated-${Date.now()}@example.com`;
      const response = await makeRequest('PUT', `/api/v1/users/${createdUserId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          name: 'Updated Multiple Fields',
          email: newEmail,
          extension: 'HOTEL_MANAGEMENT',
          hasOSAccessAccount: true, // Maintain login capability
        },
      });

      if (response.status === 200 && response.body.data) {
        const user = response.body.data;
        if (user.name === 'Updated Multiple Fields' && user.email === newEmail) {
          logPass('User updated with multiple fields successfully');
          // Update testUserEmail for subsequent login tests
          testUserEmail = newEmail;
        } else {
          logFail('Update user multiple fields', 'Not all fields updated correctly');
        }
      } else {
        logFail('Update user multiple fields', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update user multiple fields', error.message);
    }
  }

  // Test 11.5: Update user - Empty body (should return existing user)
  if (createdUserId) {
    logTest('PUT /api/v1/users/:id - Update User (Empty Body)');
    try {
      const response = await makeRequest('PUT', `/api/v1/users/${createdUserId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {},
      });

      if (response.status === 200 && response.body.data) {
        logPass('Returns existing user when update body is empty');
      } else {
        logFail('Update user with empty body', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update user with empty body', error.message);
    }
  }

  // Test 11.6: Update user - Invalid role (SKIPPED - Roles will be tested separately)
  // Roles are now IDs, not enum values. This test will be added when role tests are implemented.

  // Test 11.7: Update user - Invalid extension enum
  if (createdUserId) {
    logTest('PUT /api/v1/users/:id - Update User (Invalid Extension)');
    try {
      const response = await makeRequest('PUT', `/api/v1/users/${createdUserId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          extension: 'INVALID_EXTENSION',
        },
      });

      if (response.status === 400) {
        logPass('Fails with invalid extension enum');
      } else {
        logFail('Update user with invalid extension', `Expected 400, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update user with invalid extension', error.message);
    }
  }

  // Test 12: Create user without authentication - Should fail
  logTest('POST /api/v1/users - Create User without Token (401)');
  try {
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        extension: DEFAULT_EXTENSION,
        name: 'Unauthorized User',
        email: `unauth-${Date.now()}@example.com`,
        password: 'Password123!',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when creating user without authentication');
    } else {
      logFail('Create user without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create user without token', error.message);
  }

  // Test 13: Get user without authentication - Should fail
  if (createdUserId) {
    logTest('GET /api/v1/users/:id - Get User without Token (401)');
    try {
      const response = await makeRequest('GET', `/api/v1/users/${createdUserId}`, {
        headers: { 'x-tenant-id': TENANT_ID },
      });

      if (response.status === 401) {
        logPass('Returns 401 when getting user without authentication');
      } else {
        logFail('Get user without token', `Expected 401, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get user without token', error.message);
    }
  }

  // ==========================================
  // SECTION 2: AUTHENTICATION TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Authentication with Created User', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 14: Login with created user - Success
  if (createdUserId) {
    logTest('POST /api/v1/extensions/auth/login - Login with Created User (Success)');
    try {
      const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
        headers: { 'x-tenant-id': TENANT_ID },
        body: {
          email: testUserEmail,
          password: testUserPassword,
        },
      });

      if (response.status === 200 && response.body.accessToken) {
        authToken = response.body.accessToken;
        logPass('Login successful with created user');
      } else {
        logFail('Login with created user', `Expected 200 with token, received ${response.status}`);
      }
    } catch (error) {
      logFail('Login with created user', error.message);
    }
  }

  // Test 15: Login with created user - Wrong password
  if (createdUserId) {
    logTest('POST /api/v1/extensions/auth/login - Login with Wrong Password (401)');
    try {
      const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
        headers: { 'x-tenant-id': TENANT_ID },
        body: {
          email: testUserEmail,
          password: 'WrongPassword123!',
        },
      });

      if (response.status === 401) {
        logPass('Fails with incorrect password');
      } else {
        logFail('Login with wrong password', `Expected 401, received ${response.status}`);
      }
    } catch (error) {
      logFail('Login with wrong password', error.message);
    }
  }

  // Test 16: Login with created user - Wrong email
  if (createdUserId) {
    logTest('POST /api/v1/extensions/auth/login - Login with Wrong Email (401)');
    try {
      const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
        headers: { 'x-tenant-id': TENANT_ID },
        body: {
          email: 'wrong-email@example.com',
          password: testUserPassword,
        },
      });

      if (response.status === 401) {
        logPass('Fails with incorrect email');
      } else {
        logFail('Login with wrong email', `Expected 401, received ${response.status}`);
      }
    } catch (error) {
      logFail('Login with wrong email', error.message);
    }
  }

  // Test 17: Get current user (me) with token - Success
  if (authToken) {
    logTest('GET /api/v1/users/me - Get Current User with Token (Success)');
    try {
      const response = await makeRequest('GET', '/api/v1/users/me', {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${authToken}`,
        },
      });

      if (response.status === 200 && response.body.data) {
        logPass('Current user retrieved successfully with token');
      } else {
        logFail('Get current user with token', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get current user with token', error.message);
    }
  }

  // Test 18: Get current user (me) without token - Unauthorized
  logTest('GET /api/v1/users/me - Get Current User without Token (401)');
  try {
    const response = await makeRequest('GET', '/api/v1/users/me', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 without authentication token');
    } else {
      logFail('Get current user without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get current user without token', error.message);
  }

  // Test 19: Get current user (me) with invalid token - Unauthorized
  logTest('GET /api/v1/users/me - Get Current User with Invalid Token (401)');
  try {
    const response = await makeRequest('GET', '/api/v1/users/me', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': 'Bearer invalid-token-12345',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 with invalid token');
    } else {
      logFail('Get current user with invalid token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get current user with invalid token', error.message);
  }

  // Test 20: Update user with token - Success
  if (createdUserId && authToken) {
    logTest('PUT /api/v1/users/:id - Update User with Token (Success)');
    try {
      const response = await makeRequest('PUT', `/api/v1/users/${createdUserId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${authToken}`,
        },
        body: {
          name: 'Updated via Token',
        },
      });

      if (response.status === 200) {
        logPass('User updated successfully using token');
      } else {
        logFail('Update user with token', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update user with token', error.message);
    }
  }

  // Test 21: Delete user - Success
  if (createdUserId) {
    logTest('DELETE /api/v1/users/:id - Delete User (Success)');
    try {
      const response = await makeRequest('DELETE', `/api/v1/users/${createdUserId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      if (response.status === 200) {
        logPass(`User deleted successfully with ID: ${createdUserId}`);
        createdUserId = null; // Mark as deleted
      } else {
        logFail('Delete user', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete user', error.message);
    }
  }

  // Test 22: Login with deleted user - Should fail
  if (testUserEmail) {
    logTest('POST /api/v1/extensions/auth/login - Login with Deleted User (401)');
    try {
      const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
        headers: { 'x-tenant-id': TENANT_ID },
        body: {
          email: testUserEmail,
          password: testUserPassword,
        },
      });

      if (response.status === 401) {
        logPass('Fails to login with deleted user');
      } else {
        logFail('Login with deleted user', `Expected 401, received ${response.status}`);
      }
    } catch (error) {
      logFail('Login with deleted user', error.message);
    }
  }

  // Test 23: Get deleted user - Should fail
  if (createdUserId) {
    logTest('GET /api/v1/users/:id - Get Deleted User (404)');
    try {
      const response = await makeRequest('GET', `/api/v1/users/${createdUserId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      if (response.status === 404) {
        logPass('Returns 404 for deleted user');
      } else {
        logFail('Get deleted user', `Expected 404, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get deleted user', error.message);
    }
  }

  // Test: Invalid fields value (400)
  logTest('GET /api/v1/users?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/api/v1/users?fields=invalid-field', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });
    if (r.status === 400) {
      logPass('400 for invalid fields value');
    } else {
      logFail('Invalid fields value not rejected', `Expected 400, got ${r.status}`);
    }
  } catch (e) {
    logFail('Invalid fields value', e.message);
  }

  // ==========================================
  // SECTION 3: VALIDATION EDGE CASES
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Validation Edge Cases', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 24: List users - Invalid pagination
  logTest('GET /api/v1/users - List Users (Invalid Pagination)');
  try {
    const response = await makeRequest('GET', '/api/v1/users?page=0&limit=-1', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 400) {
      logPass('Fails with invalid pagination parameters');
    } else {
      logFail('List users with invalid pagination', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('List users with invalid pagination', error.message);
  }

  // Test 25: Update user - Invalid ID format
  logTest('PUT /api/v1/users/:id - Update User (Invalid ID Format)');
  try {
    const response = await makeRequest('PUT', '/api/v1/users/invalid-id', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        name: 'Updated Name',
      },
    });

    if (response.status === 400) {
      logPass('Fails with invalid ID format');
    } else {
      logFail('Update user with invalid ID format', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update user with invalid ID format', error.message);
  }

  // Test 26: Delete user - Invalid ID format
  logTest('DELETE /api/v1/users/:id - Delete User (Invalid ID Format)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/users/invalid-id', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 400) {
      logPass('Fails with invalid ID format');
    } else {
      logFail('Delete user with invalid ID format', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete user with invalid ID format', error.message);
  }

  // Test 27: Delete user - Not found
  logTest('DELETE /api/v1/users/:id - Delete User (Not Found)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/users/999999', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 404) {
      logPass('Returns 404 when deleting non-existent user');
    } else {
      logFail('Delete non-existent user', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent user', error.message);
  }

  // Test 28: Delete user without authentication - Should fail
  logTest('DELETE /api/v1/users/:id - Delete User without Token (401)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/users/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when deleting user without authentication');
    } else {
      logFail('Delete user without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete user without token', error.message);
  }

  // Test 29: Update user without authentication - Should fail
  logTest('PUT /api/v1/users/:id - Update User without Token (401)');
  try {
    const response = await makeRequest('PUT', '/api/v1/users/1', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        name: 'Unauthorized Update',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when updating user without authentication');
    } else {
      logFail('Update user without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update user without token', error.message);
  }

  // Test 30: List users without authentication - Should fail
  logTest('GET /api/v1/users - List Users without Token (401)');
  try {
    const response = await makeRequest('GET', '/api/v1/users', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when listing users without authentication');
    } else {
      logFail('List users without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('List users without token', error.message);
  }

  // ==========================================
  // CLEANUP: Delete all created users
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[CLEANUP] Deleting Created Users', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Delete all tracked users
  if (createdUserIds.length > 0) {
    logTest('DELETE /api/v1/users/:id - Cleanup: Delete All Created Users');
    let deletedCount = 0;
    let failedCount = 0;

    for (const userId of createdUserIds) {
      try {
        const response = await makeRequest('DELETE', `/api/v1/users/${userId}`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (response.status === 200) {
          deletedCount++;
        } else {
          failedCount++;
        }
      } catch (error) {
        failedCount++;
      }
    }

    if (deletedCount > 0) {
      logPass(`Deleted ${deletedCount} user(s) during cleanup`);
    }
    if (failedCount > 0) {
      logPass(`${failedCount} user(s) could not be deleted (may have been already deleted)`);
    }
    if (deletedCount === 0 && failedCount === 0) {
      logPass('No users to delete (none were created or all were already deleted)');
    }
  } else {
    logPass('No users were created during tests, skipping cleanup');
  }

  // Also try to find and delete any remaining test users by email pattern (fallback)
  logTest('DELETE /api/v1/users - Cleanup: Delete Remaining Test Users by Pattern');
  try {
    const response = await makeRequest('GET', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      const testUsers = response.body.data.filter(user => 
        (user.email && (
          user.email.includes('fulluser-') ||
          user.email.includes('test-') ||
          user.email.includes('updated-') ||
          user.email.includes('no-password-') ||
          user.email.includes('multiuser-') ||
          user.email.includes('empty-name-')
        )) ||
        (user.name && (
          user.name.includes('Guest User') ||
          user.name.includes('Multi User') ||
          user.name === 'Full User'
        ))
      );

      let deletedCount = 0;
      for (const user of testUsers) {
        // Skip if already in createdUserIds (already deleted)
        if (createdUserIds.includes(user.id)) {
          continue;
        }
        try {
          const deleteResponse = await makeRequest('DELETE', `/api/v1/users/${user.id}`, {
            headers: {
              'x-tenant-id': TENANT_ID,
              'Authorization': `Bearer ${adminToken}`,
            },
          });
          if (deleteResponse.status === 200) {
            deletedCount++;
          }
        } catch (error) {
          // Continue with next user
        }
      }
      if (deletedCount > 0) {
        logPass(`Deleted ${deletedCount} additional test user(s) by pattern matching`);
      } else {
        logPass('No additional test users found by pattern matching');
      }
    }
  } catch (error) {
    logPass(`Pattern-based cleanup attempted (error: ${error.message})`);
  }

  // Summary
  printSummary('Users CRUD and Auth E2E Tests');
  exit();
}

// Run tests
runTests().catch(handleFatalError);

