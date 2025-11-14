const { BASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');

// Console colors
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

let passed = 0;
let failed = 0;
const failures = [];

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logTest(name) {
  log(`\n[TEST] ${name}`, 'cyan');
}

function logPass(message) {
  log(`  [OK] ${message}`, 'green');
  passed++;
}

function logFail(message, error) {
  log(`  [FAIL] ${message}`, 'red');
  if (error) {
    log(`     Error: ${error}`, 'red');
  }
  failed++;
  failures.push({ test: message, error });
}

async function makeRequest(method, endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  if (options.body) {
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));
    return {
      status: response.status,
      body: data,
      headers: response.headers,
    };
  } catch (error) {
    throw new Error(`Request failed: ${error.message}`);
  }
}

// Helper to get auth token
async function login(email, password, tenantId = 'alex') {
  const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
    headers: { 'x-tenant-id': tenantId },
    body: { email, password },
  });
  return response.body.accessToken;
}

async function runTests() {
  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[START] Starting Users CRUD and Auth E2E Tests', 'blue');
  log(`[URL] Base URL: ${BASE_URL}`, 'blue');
  log('═══════════════════════════════════════════════════════════\n', 'blue');

  let createdUserId = null;
  let testUserEmail = `test-${Date.now()}@example.com`;
  let testUserPassword = 'TestPassword123!';
  let authToken = null;
  let adminToken = null; // Token for admin operations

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
        name: 'Test User',
        email: testUserEmail,
        password: testUserPassword,
        hasOSAccessAccount: true, // Enable account for login
      },
    });

    if (response.status === 201) {
      if (response.body.data && response.body.data.id) {
        createdUserId = response.body.data.id;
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

  // Test 3: Create user - Invalid email format
  logTest('POST /api/v1/users - Create User (Invalid Email)');
  try {
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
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
        role: 'GUEST',
        extension: 'HOTEL_MANAGEMENT',
        hasOSAccessAccount: true,
        hasUpkeyAccount: false,
        hasRentandpassAccount: true,
      },
    });

    if (response.status === 201 && response.body.data) {
      const user = response.body.data;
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

  // Test 8.2: Create user - GUEST role (no email/password required)
  logTest('POST /api/v1/users - Create User (GUEST Role, No Email/Password)');
  try {
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        name: `Guest User ${Date.now()}`, // Unique name to avoid conflicts
        role: 'GUEST',
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.role === 'GUEST') {
      logPass('GUEST user created successfully without email/password');
    } else {
      logFail('Create GUEST user', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create GUEST user', error.message);
  }

  // Test 8.3: Create user - Missing email/password for non-GUEST role
  logTest('POST /api/v1/users - Create User (Missing Email/Password for Non-GUEST)');
  try {
    const response = await makeRequest('POST', '/api/v1/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        name: 'User Without Email',
        role: 'ASSOCIATE', // Non-GUEST role requires email/password
      },
    });

    if (response.status === 400) {
      logPass('Fails when email/password missing for non-GUEST role');
    } else {
      logFail('Create user without email/password', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create user without email/password', error.message);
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
          name: `Multi User ${i}`,
          email: `multiuser-${Date.now()}-${i}@example.com`,
          password: 'Password123!',
        },
      });
      if (response.status === 201 && response.body.data && response.body.data.id) {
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

  // Test 11.1: Update user - Change role
  if (createdUserId) {
    logTest('PUT /api/v1/users/:id - Update User (Change Role)');
    try {
      const response = await makeRequest('PUT', `/api/v1/users/${createdUserId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          role: 'ASSOCIATE',
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.role === 'ASSOCIATE') {
        logPass('User role updated successfully');
      } else {
        logFail('Update user role', `Expected 200 with role=ASSOCIATE, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update user role', error.message);
    }
  }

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

  // Test 11.3: Update user - Change password
  if (createdUserId) {
    logTest('PUT /api/v1/users/:id - Update User (Change Password)');
    try {
      const response = await makeRequest('PUT', `/api/v1/users/${createdUserId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          password: 'NewPassword123!',
        },
      });

      if (response.status === 200) {
        logPass('User password updated successfully');
        // Update test password for subsequent login tests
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
          role: 'AUDITOR',
          hasOSAccessAccount: true, // Maintain login capability
        },
      });

      if (response.status === 200 && response.body.data) {
        const user = response.body.data;
        if (user.name === 'Updated Multiple Fields' && user.role === 'AUDITOR') {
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

  // Test 11.6: Update user - Invalid role enum
  if (createdUserId) {
    logTest('PUT /api/v1/users/:id - Update User (Invalid Role)');
    try {
      const response = await makeRequest('PUT', `/api/v1/users/${createdUserId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          role: 'INVALID_ROLE',
        },
      });

      if (response.status === 400) {
        logPass('Fails with invalid role enum');
      } else {
        logFail('Update user with invalid role', `Expected 400, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update user with invalid role', error.message);
    }
  }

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

  // Summary
  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SUMMARY] Test Summary', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');
  log(`[PASS] Passed: ${passed}`, 'green');
  log(`[FAIL] Failed: ${failed}`, failed > 0 ? 'red' : 'green');
  log(`[TOTAL] Total: ${passed + failed}`, 'blue');

  if (failures.length > 0) {
    log('\n[FAIL] Failed Tests:', 'red');
    failures.forEach((failure, index) => {
      log(`  ${index + 1}. ${failure.test}`, 'red');
      if (failure.error) {
        log(`     ${failure.error}`, 'yellow');
      }
    });
  }

  log('\n', 'reset');
  process.exit(failed > 0 ? 1 : 0);
}

// Run tests
runTests().catch((error) => {
  log(`\n[FATAL ERROR] ${error.message}`, 'red');
  process.exit(1);
});

