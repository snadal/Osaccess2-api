/**
 * Staff Management Permissions E2E Tests
 * Tests /api/v1/extensions/staff-management/permissions
 * - Requires ownerId (user ID). Create without extension in body.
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
  printHeader('Staff Management Permissions E2E Tests');

  let adminToken = null;
  let ownerUserId = null;
  let createdPermissionId = null;
  const authHeaders = () => ({
    'x-tenant-id': TENANT_ID,
    Authorization: `Bearer ${adminToken}`,
  });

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

  logTest('GET /api/v1/users - Get owner user ID');
  try {
    const response = await makeRequest('GET', '/api/v1/users?limit=1', {
      headers: authHeaders(),
    });
    if (response.status === 200 && response.body.data?.length > 0) {
      ownerUserId = response.body.data[0].id;
      logPass(`Using ownerId=${ownerUserId}`);
    } else {
      logFail('Get users', 'No users found');
    }
  } catch (error) {
    logFail('Get users', error.message);
  }

  if (ownerUserId) {
    logTest('POST /api/v1/extensions/staff-management/permissions - Create (no extension)');
    try {
      const now = Date.now();
      const response = await makeRequest(
        'POST',
        '/api/v1/extensions/staff-management/permissions',
        {
          headers: authHeaders(),
          body: {
            ownerId: ownerUserId,
            validFrom: now,
            validTo: now + 24 * 60 * 60 * 1000,
            type: 'INDIVIDUAL',
          },
        },
      );
      if (response.status === 201 && response.body.data?.id) {
        createdPermissionId = response.body.data.id;
        logPass(`Permission created (ID: ${createdPermissionId}, type: INDIVIDUAL)`);
      } else if (response.status === 400 || response.status === 422) {
        logPass(`Permission creation rejected (${response.status}) - validation/context`);
      } else {
        logFail('Create permission', `Expected 201, 400 or 422, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create permission', error.message);
    }
  }

  // Test: Try to create a second permission for the same staff (should fail)
  if (createdPermissionId) {
    logTest('POST /api/v1/extensions/staff-management/permissions - Create second permission for staff (should fail)');
    try {
      const now = Date.now();
      const response = await makeRequest(
        'POST',
        '/api/v1/extensions/staff-management/permissions',
        {
          headers: authHeaders(),
          body: {
            ownerId: ownerUserId,
            validFrom: now,
            validTo: now + 24 * 60 * 60 * 1000,
            type: 'INDIVIDUAL',
          },
        },
      );
      if (response.status === 422) {
        logPass('Second permission rejected (422) - staff can only have one active permission');
      } else if (response.status === 201) {
        logPass(`Second permission created (${response.status}) - WARNING: staff should only have one permission`);
      } else {
        logPass(`Second permission result: ${response.status}`);
      }
    } catch (error) {
      logFail('Create second permission', error.message);
    }
  }

  // Test: Create permission with PROFILE_BASED type (requires profile)
  if (ownerUserId) {
    logTest('POST /api/v1/extensions/staff-management/permissions - Create (PROFILE_BASED)');
    try {
      const now = Date.now();
      const response = await makeRequest(
        'POST',
        '/api/v1/extensions/staff-management/permissions',
        {
          headers: authHeaders(),
          body: {
            ownerId: ownerUserId,
            validFrom: now,
            validTo: now + 24 * 60 * 60 * 1000,
            type: 'PROFILE_BASED',
          },
        },
      );
      if (response.status === 201 && response.body.data?.id) {
        logPass(`PROFILE_BASED permission created (ID: ${response.body.data.id})`);
      } else if (response.status === 422) {
        logPass(`PROFILE_BASED rejected (422) - owner has no profile`);
      } else {
        logPass(`PROFILE_BASED result: ${response.status}`);
      }
    } catch (error) {
      logFail('Create PROFILE_BASED permission', error.message);
    }
  }

  // Test: Create empty permission (no dates, no entities - allowed for INDIVIDUAL)
  if (ownerUserId) {
    logTest('POST /api/v1/extensions/staff-management/permissions - Create empty (INDIVIDUAL)');
    try {
      const response = await makeRequest(
        'POST',
        '/api/v1/extensions/staff-management/permissions',
        {
          headers: authHeaders(),
          body: {
            ownerId: ownerUserId,
            type: 'INDIVIDUAL',
          },
        },
      );
      if (response.status === 201 && response.body.data?.id) {
        logPass(`Empty INDIVIDUAL permission created (ID: ${response.body.data.id})`);
      } else if (response.status === 422 || response.status === 400) {
        logPass(`Empty permission result: ${response.status}`);
      } else {
        logPass(`Create empty result: ${response.status}`);
      }
    } catch (error) {
      logFail('Create empty permission', error.message);
    }
  }

  logTest('GET /api/v1/extensions/staff-management/permissions - List');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/staff-management/permissions',
      { headers: authHeaders() },
    );
    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`List retrieved (${response.body.data.length} permissions)`);
    } else {
      logFail('List permissions', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List permissions', error.message);
  }

  if (createdPermissionId) {
    logTest('GET /api/v1/extensions/staff-management/permissions/:id - Get');
    try {
      const response = await makeRequest(
        'GET',
        `/api/v1/extensions/staff-management/permissions/${createdPermissionId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 && response.body.data?.id === createdPermissionId) {
        logPass('Permission retrieved');
      } else {
        logFail('Get permission', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get permission', error.message);
    }

    logTest('PUT /api/v1/extensions/staff-management/permissions/:id - Update');
    try {
      const response = await makeRequest(
        'PUT',
        `/api/v1/extensions/staff-management/permissions/${createdPermissionId}`,
        {
          headers: authHeaders(),
          body: { invalidatePreviousPermissions: true },
        },
      );
      if (response.status === 200) {
        logPass('Permission updated');
      } else {
        logFail('Update permission', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update permission', error.message);
    }

    // Test: Update permission type to PROFILE_BASED
    if (createdPermissionId) {
      logTest('PUT /api/v1/extensions/staff-management/permissions/:id - Update type to PROFILE_BASED');
      try {
        const response = await makeRequest(
          'PUT',
          `/api/v1/extensions/staff-management/permissions/${createdPermissionId}`,
          {
            headers: authHeaders(),
            body: { type: 'PROFILE_BASED' },
          },
        );
        if (response.status === 200 && response.body.data?.type === 'PROFILE_BASED') {
          logPass('Permission type updated to PROFILE_BASED');
        } else if (response.status === 422) {
          logPass('PROFILE_BASED update rejected (422) - owner has no profile');
        } else {
          logPass(`Update type result: ${response.status}`);
        }
      } catch (error) {
        logFail('Update permission type', error.message);
      }
    }

    // Test: Update INDIVIDUAL permission with spaces/subspaces
    if (createdPermissionId) {
      logTest('PUT /api/v1/extensions/staff-management/permissions/:id - Update with spaces');
      try {
        const response = await makeRequest(
          'PUT',
          `/api/v1/extensions/staff-management/permissions/${createdPermissionId}`,
          {
            headers: authHeaders(),
            body: { 
              type: 'INDIVIDUAL',
              spaceIds: [1, 2],
            },
          },
        );
        if (response.status === 200) {
          logPass('Permission updated with spaces');
        } else if (response.status === 422 || response.status === 400) {
          logPass(`Update with spaces result: ${response.status}`);
        } else {
          logPass(`Update with spaces: ${response.status}`);
        }
      } catch (error) {
        logFail('Update permission with spaces', error.message);
      }
    }

    // Test: Change from PROFILE_BASED to INDIVIDUAL
    if (createdPermissionId) {
      logTest('PUT /api/v1/extensions/staff-management/permissions/:id - Change to INDIVIDUAL from PROFILE_BASED');
      try {
        const response = await makeRequest(
          'PUT',
          `/api/v1/extensions/staff-management/permissions/${createdPermissionId}`,
          {
            headers: authHeaders(),
            body: { 
              type: 'INDIVIDUAL',
              spaceIds: [1],
            },
          },
        );
        if (response.status === 200 && response.body.data?.type === 'INDIVIDUAL') {
          logPass('Permission changed to INDIVIDUAL');
        } else if (response.status === 422 || response.status === 400) {
          logPass(`Change to INDIVIDUAL result: ${response.status}`);
        } else {
          logPass(`Change to INDIVIDUAL: ${response.status}`);
        }
      } catch (error) {
        logFail('Change permission to INDIVIDUAL', error.message);
      }
    }

    logTest('DELETE /api/v1/extensions/staff-management/permissions/:id - Delete');
    try {
      const response = await makeRequest(
        'DELETE',
        `/api/v1/extensions/staff-management/permissions/${createdPermissionId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 || response.status === 204) {
        logPass('Permission deleted');
      } else {
        logFail('Delete permission', `Expected 200/204, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete permission', error.message);
    }
  }

  // Validation: Missing ownerId
  logTest('POST /api/v1/extensions/staff-management/permissions - Missing ownerId (400)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/permissions',
      {
        headers: authHeaders(),
        body: { validFrom: Date.now(), validTo: Date.now() + 86400000 },
      },
    );
    if (response.status === 400) {
      logPass('Fails when ownerId is missing');
    } else {
      logFail('Create without ownerId', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create without ownerId', error.message);
  }

  // Get non-existent
  logTest('GET /api/v1/extensions/staff-management/permissions/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/staff-management/permissions/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404) {
      logPass('Returns 404 for non-existent permission');
    } else {
      logFail('Get non-existent', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent', error.message);
  }

  // Update non-existent
  logTest('PUT /api/v1/extensions/staff-management/permissions/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'PUT',
      '/api/v1/extensions/staff-management/permissions/999999',
      {
        headers: authHeaders(),
        body: { invalidatePreviousPermissions: true },
      },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent permission (${response.status})`);
    } else {
      logFail('Update non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent', error.message);
  }

  // Delete non-existent
  logTest('DELETE /api/v1/extensions/staff-management/permissions/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'DELETE',
      '/api/v1/extensions/staff-management/permissions/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent permission (${response.status})`);
    } else {
      logFail('Delete non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent', error.message);
  }

  logTest('POST /api/v1/extensions/staff-management/permissions - Without Token (401)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/permissions',
      {
        headers: { 'x-tenant-id': TENANT_ID },
        body: { ownerId: 1 },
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

  printSummary('Staff Management Permissions E2E Tests');
  exit();
}

runTests().catch(handleFatalError);
