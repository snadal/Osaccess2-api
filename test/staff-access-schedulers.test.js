/**
 * Staff access schedulers E2E tests
 * Tests /v1/extensions/staff/access-schedulers (no extension in body)
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');

const {
  logTest,
  logPass,
  logFail,
  makeRequest,
  printSummary,
  printHeader,
  exit,
  handleFatalError,
} = createTestContext();

const minimalAccessSchedulerPayload = (name) => ({
  name,
  isEnabled: true,
  timeRanges: [{ startTime: '09:00', endTime: '18:00' }],
  restriction: {
    type: 'none',
    weekDays: [],
    month: null,
    monthDays: [],
  },
});

async function runTests() {
  printHeader('Staff extension — access schedulers E2E');

  let adminToken = null;
  let createdAccessSchedulerId = null;
  const authHeaders = () => ({
    'x-tenant-id': TENANT_ID,
    Authorization: `Bearer ${adminToken}`,
  });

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

  logTest('POST /v1/extensions/staff/access-schedulers - Create (no extension)');
  try {
    const response = await makeRequest(
      'POST',
      '/v1/extensions/staff/access-schedulers',
      {
        headers: authHeaders(),
        body: minimalAccessSchedulerPayload(`StaffAccessScheduler_${Date.now()}`),
      },
    );
    if (response.status === 201 && response.body.data?.id) {
      createdAccessSchedulerId = response.body.data.id;
      logPass(`Access scheduler created (ID: ${createdAccessSchedulerId})`);
    } else {
      logFail('Create access scheduler', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create access scheduler', error.message);
  }

  logTest('GET /v1/extensions/staff/access-schedulers - List');
  try {
    const response = await makeRequest(
      'GET',
      '/v1/extensions/staff/access-schedulers',
      { headers: authHeaders() },
    );
    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`List retrieved (${response.body.data.length} access schedulers)`);
    } else {
      logFail('List access schedulers', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List access schedulers', error.message);
  }

  if (createdAccessSchedulerId) {
    logTest('GET /v1/extensions/staff/access-schedulers/:id - Get');
    try {
      const response = await makeRequest(
        'GET',
        `/v1/extensions/staff/access-schedulers/${createdAccessSchedulerId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 && response.body.data?.id === createdAccessSchedulerId) {
        logPass('Access scheduler retrieved');
      } else {
        logFail('Get access scheduler', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get access scheduler', error.message);
    }

    logTest('PUT /v1/extensions/staff/access-schedulers/:id - Update');
    try {
      const response = await makeRequest(
        'PUT',
        `/v1/extensions/staff/access-schedulers/${createdAccessSchedulerId}`,
        {
          headers: authHeaders(),
          body: { name: `StaffAccessScheduler_Updated_${Date.now()}` },
        },
      );
      if (response.status === 200) {
        logPass('Access scheduler updated');
      } else {
        logFail('Update access scheduler', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update access scheduler', error.message);
    }

    logTest('DELETE /v1/extensions/staff/access-schedulers/:id - Delete');
    try {
      const response = await makeRequest(
        'DELETE',
        `/v1/extensions/staff/access-schedulers/${createdAccessSchedulerId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 || response.status === 204) {
        logPass('Access scheduler deleted');
      } else {
        logFail('Delete access scheduler', `Expected 200/204, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete access scheduler', error.message);
    }
  }

  // Validation: Missing name
  logTest('POST /v1/extensions/staff/access-schedulers - Missing name (400)');
  try {
    const response = await makeRequest(
      'POST',
      '/v1/extensions/staff/access-schedulers',
      {
        headers: authHeaders(),
        body: {
          isEnabled: true,
          timeRanges: [{ startTime: '09:00', endTime: '18:00' }],
          restriction: { type: 'none', weekDays: [], month: null, monthDays: [] },
        },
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
  logTest('GET /v1/extensions/staff/access-schedulers/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'GET',
      '/v1/extensions/staff/access-schedulers/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404) {
      logPass('Returns 404 for non-existent access scheduler');
    } else {
      logFail('Get non-existent', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent', error.message);
  }

  // Update non-existent
  logTest('PUT /v1/extensions/staff/access-schedulers/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'PUT',
      '/v1/extensions/staff/access-schedulers/999999',
      {
        headers: authHeaders(),
        body: { name: 'NotFound' },
      },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent access scheduler (${response.status})`);
    } else {
      logFail('Update non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent', error.message);
  }

  // Delete non-existent
  logTest('DELETE /v1/extensions/staff/access-schedulers/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'DELETE',
      '/v1/extensions/staff/access-schedulers/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent access scheduler (${response.status})`);
    } else {
      logFail('Delete non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent', error.message);
  }

  // Test: Invalid fields value (400)
  logTest('GET /v1/extensions/staff/access-schedulers?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/v1/extensions/staff/access-schedulers?fields=invalid-field', {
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

  logTest('POST /v1/extensions/staff/access-schedulers - Without Token (401)');
  try {
    const response = await makeRequest(
      'POST',
      '/v1/extensions/staff/access-schedulers',
      {
        headers: { 'x-tenant-id': TENANT_ID },
        body: minimalAccessSchedulerPayload('Unauth'),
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

  printSummary('Staff extension — access schedulers E2E');
  exit();
}

runTests().catch(handleFatalError);
