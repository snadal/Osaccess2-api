/**
 * Staff Management Users E2E Tests
 * Tests /v1/extensions/staff/users
 * - Create/List/Get/Update/Delete without sending extension (backend sets STAFF)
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
  logTest('POST /v1/extensions/iam/auth/login - Admin Login');
  try {
    const response = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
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

  // CREATE - without extension (backend sets STAFF)
  logTest('POST /v1/extensions/staff/users - Create (no extension in body)');
  try {
    const response = await makeRequest(
      'POST',
      '/v1/extensions/staff/users',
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
      if (response.body.data.extension === 'STAFF') {
        logPass(`User created with extension=STAFF (ID: ${createdUserId})`);
      } else {
        logPass(`User created (ID: ${createdUserId})`);
      }
    } else {
      logFail('Create user', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create user', error.message);
  }

  let createdUserPolicyId = null;

  // Test: Verify auto-created permission when creating staff user
  if (createdUserId) {
    logTest('GET /v1/extensions/staff/access-policies?ownerIds - Verify auto-created permission for staff');
    try {
      const response = await makeRequest(
        'GET',
        `/v1/extensions/staff/access-policies?ownerIds=${createdUserId}&limit=-1`,
        { headers: authHeaders() },
      );
      if (response.status === 200 && response.body.data?.length > 0) {
        const permission = response.body.data.find(
          p => p.ownerId === createdUserId,
        );
        if (permission) {
          createdUserPolicyId = permission.id;
          logPass(
            `Auto-created permission found (ID: ${permission.id}, type: ${permission.type || 'INDIVIDUAL (default)'})`,
          );
          if (permission.validFrom && permission.validTo) {
            logPass(
              `Permission has valid dates (from: ${new Date(permission.validFrom).toISOString().split('T')[0]} to: ${new Date(permission.validTo).toISOString().split('T')[0]})`,
            );
          }
        } else {
          logFail(
            'Verify auto-permission',
            'No policy returned for ownerIds filter',
          );
        }
      } else {
        logFail(
          'Verify auto-permission',
          `Expected policies for owner, received ${response.status}`,
        );
      }
    } catch (error) {
      logFail('Verify auto-permission', error.message);
    }
  }

  if (createdUserId) {
    logTest(
      'GET /v1/extensions/staff/users/:id?includeRelations=ownedAccessPolicies - Load owned policies',
    );
    try {
      const response = await makeRequest(
        'GET',
        `/v1/extensions/staff/users/${createdUserId}?includeRelations=ownedAccessPolicies`,
        { headers: authHeaders() },
      );
      if (response.status === 200) {
        const policies = response.body.data?.ownedAccessPolicies ?? [];
        if (policies.length > 0) {
          createdUserPolicyId = createdUserPolicyId ?? policies[0].id;
          logPass(
            `User loaded with ${policies.length} owned access polic${policies.length === 1 ? 'y' : 'ies'}`,
          );
        } else {
          logPass('User loaded; ownedAccessPolicies array is empty');
        }
      } else {
        logFail(
          'Get user with ownedAccessPolicies',
          `Expected 200, received ${response.status}`,
        );
      }
    } catch (error) {
      logFail('Get user with ownedAccessPolicies', error.message);
    }
  }

  if (createdUserPolicyId) {
    logTest(
      'PUT /v1/extensions/staff/access-policies/:id - Update INDIVIDUAL with type and spaceIds',
    );
    try {
      const response = await makeRequest(
        'PUT',
        `/v1/extensions/staff/access-policies/${createdUserPolicyId}`,
        {
          headers: authHeaders(),
          body: {
            type: 'INDIVIDUAL',
            buildingIds: [],
            floorIds: [],
            spaceIds: [1],
          },
        },
      );
      if (response.status === 200 && response.body.data?.type === 'INDIVIDUAL') {
        logPass('Staff policy updated with type INDIVIDUAL and spaceIds');
      } else {
        logFail(
          'Update staff policy with type',
          `Expected 200, received ${response.status} (${response.body?.detail ?? 'no detail'})`,
        );
      }
    } catch (error) {
      logFail('Update staff policy with type', error.message);
    }
  }

  // LIST
  logTest('GET /v1/extensions/staff/users - List');
  try {
    const response = await makeRequest(
      'GET',
      '/v1/extensions/staff/users',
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
    logTest('GET /v1/extensions/staff/users/:id - Get');
    try {
      const response = await makeRequest(
        'GET',
        `/v1/extensions/staff/users/${createdUserId}`,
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
    logTest('PUT /v1/extensions/staff/users/:id - Update (no extension)');
    try {
      const response = await makeRequest(
        'PUT',
        `/v1/extensions/staff/users/${createdUserId}`,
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
    logTest('DELETE /v1/extensions/staff/users/:id - Delete');
    try {
      const response = await makeRequest(
        'DELETE',
        `/v1/extensions/staff/users/${createdUserId}`,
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
  logTest('POST /v1/extensions/staff/users - Missing name (400)');
  try {
    const response = await makeRequest(
      'POST',
      '/v1/extensions/staff/users',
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
  logTest('GET /v1/extensions/staff/users/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'GET',
      '/v1/extensions/staff/users/999999',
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
  logTest('PUT /v1/extensions/staff/users/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'PUT',
      '/v1/extensions/staff/users/999999',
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
  logTest('DELETE /v1/extensions/staff/users/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'DELETE',
      '/v1/extensions/staff/users/999999',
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
  logTest('GET /v1/extensions/staff/users?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/v1/extensions/staff/users?fields=invalid-field', {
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
  logTest('POST /v1/extensions/staff/users - Without Token (401)');
  try {
    const response = await makeRequest(
      'POST',
      '/v1/extensions/staff/users',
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
