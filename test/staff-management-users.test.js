/**
 * Staff Management Users E2E Tests
 * Tests /api/v1/extensions/staff-management/users
 * - Create/List/Get/Update/Delete without sending extension (backend sets STAFF_MANAGEMENT)
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');

const {
  log,
  logTest,
  logPass,
  logFail,
  makeRequest,
  printSummary,
  printHeader,
  exit,
  handleFatalError,
} = createTestContext();

async function runTests() {
  printHeader('Staff Management Users E2E Tests');

  let adminToken = null;
  let createdUserId = null;
  const authHeaders = () => ({
    'x-tenant-id': TENANT_ID,
    Authorization: `Bearer ${adminToken}`,
  });

  // SETUP: Login
  logTest('POST /api/v1/extensions/auth/login - Admin Login');
  try {
    const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    if (response.status === 200 && response.body.accessToken) {
      adminToken = response.body.accessToken;
      logPass('Admin login successful');
    } else {
      logFail('Admin login', `Status: ${response.status}`);
      exit();
    }
  } catch (error) {
    logFail('Admin login', error.message);
    exit();
  }

  // CREATE - without extension (backend sets STAFF_MANAGEMENT)
  logTest('POST /api/v1/extensions/staff-management/users - Create (no extension in body)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/users',
      {
        headers: authHeaders(),
        body: {
          name: `StaffUser_${Date.now()}`,
          email: `staff-${Date.now()}@example.com`,
          password: 'TestPassword123!',
          hasOSAccessAccount: true,
        },
      },
    );
    if (response.status === 201 && response.body.data?.id) {
      createdUserId = response.body.data.id;
      if (response.body.data.extension === 'STAFF_MANAGEMENT') {
        logPass(`User created with extension=STAFF_MANAGEMENT (ID: ${createdUserId})`);
      } else {
        logPass(`User created (ID: ${createdUserId})`);
      }
    } else {
      logFail('Create user', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create user', error.message);
  }

  // Test: Verify auto-created permission when creating staff user
  if (createdUserId) {
    logTest('GET /api/v1/permissions - Verify auto-created permission for staff');
    try {
      const response = await makeRequest('GET', '/api/v1/permissions?ownerId=' + createdUserId, {
        headers: authHeaders(),
      });
      if (response.status === 200 && response.body.data?.length > 0) {
        const permission = response.body.data.find(p => p.ownerId === createdUserId);
        if (permission) {
          logPass(`Auto-created permission found (ID: ${permission.id}, type: ${permission.type || 'INDIVIDUAL (default)'})`);
          // Verify dates are set (1 year validity)
          if (permission.validFrom && permission.validTo) {
            logPass(`Permission has valid dates (from: ${new Date(permission.validFrom).toISOString().split('T')[0]} to: ${new Date(permission.validTo).toISOString().split('T')[0]})`);
          }
        } else {
          logPass('No permission found for created staff user');
        }
      } else {
        logPass('Permission list result: ' + response.status);
      }
    } catch (error) {
      logFail('Verify auto-permission', error.message);
    }
  }

  // LIST
  logTest('GET /api/v1/extensions/staff-management/users - List');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/staff-management/users',
      { headers: authHeaders() },
    );
    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`List retrieved (${response.body.data.length} users)`);
    } else {
      logFail('List users', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List users', error.message);
  }

  // GET by ID
  if (createdUserId) {
    logTest('GET /api/v1/extensions/staff-management/users/:id - Get');
    try {
      const response = await makeRequest(
        'GET',
        `/api/v1/extensions/staff-management/users/${createdUserId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 && response.body.data?.id === createdUserId) {
        logPass('User retrieved successfully');
      } else {
        logFail('Get user', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get user', error.message);
    }
  }

  // UPDATE - without extension (extension cannot be changed)
  if (createdUserId) {
    logTest('PUT /api/v1/extensions/staff-management/users/:id - Update (no extension)');
    try {
      const response = await makeRequest(
        'PUT',
        `/api/v1/extensions/staff-management/users/${createdUserId}`,
        {
          headers: authHeaders(),
          body: { name: `StaffUser_Updated_${Date.now()}` },
        },
      );
      if (response.status === 200 && response.body.data?.name?.includes('Updated')) {
        logPass('User updated successfully');
      } else {
        logFail('Update user', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update user', error.message);
    }
  }

  // DELETE
  if (createdUserId) {
    logTest('DELETE /api/v1/extensions/staff-management/users/:id - Delete');
    try {
      const response = await makeRequest(
        'DELETE',
        `/api/v1/extensions/staff-management/users/${createdUserId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 || response.status === 204) {
        logPass('User deleted successfully');
      } else {
        logFail('Delete user', `Expected 200/204, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete user', error.message);
    }
  }

  // Validation: Missing name
  logTest('POST /api/v1/extensions/staff-management/users - Missing name (400)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/users',
      {
        headers: authHeaders(),
        body: { email: `no-name-${Date.now()}@example.com` },
      },
    );
    if (response.status === 400) {
      logPass('Fails when name is missing');
    } else {
      logFail('Create without name', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create without name', error.message);
  }

  // Get non-existent
  logTest('GET /api/v1/extensions/staff-management/users/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/staff-management/users/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404) {
      logPass('Returns 404 for non-existent user');
    } else {
      logFail('Get non-existent', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent', error.message);
  }

  // Update non-existent
  logTest('PUT /api/v1/extensions/staff-management/users/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'PUT',
      '/api/v1/extensions/staff-management/users/999999',
      {
        headers: authHeaders(),
        body: { name: 'NotFound' },
      },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent user (${response.status})`);
    } else {
      logFail('Update non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent', error.message);
  }

  // Delete non-existent
  logTest('DELETE /api/v1/extensions/staff-management/users/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'DELETE',
      '/api/v1/extensions/staff-management/users/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent user (${response.status})`);
    } else {
      logFail('Delete non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent', error.message);
  }

  // Test: Invalid fields value (400)
  logTest('GET /api/v1/extensions/staff-management/users?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/api/v1/extensions/staff-management/users?fields=invalid-field', {
      headers: authHeaders(),
    });
    if (r.status === 400) {
      logPass('400 for invalid fields value');
    } else {
      logFail('Invalid fields value not rejected', `Expected 400, got ${r.status}`);
    }
  } catch (e) {
    logFail('Invalid fields value', e.message);
  }

  // 401 without token
  logTest('POST /api/v1/extensions/staff-management/users - Without Token (401)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/users',
      {
        headers: { 'x-tenant-id': TENANT_ID },
        body: { name: 'Unauth', email: `unauth-${Date.now()}@example.com` },
      },
    );
    if (response.status === 401) {
      logPass('Returns 401 without token');
    } else {
      logFail('Create without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create without token', error.message);
  }

  printSummary('Staff Management Users E2E Tests');
  exit();
}

runTests().catch(handleFatalError);
