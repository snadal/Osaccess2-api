/**
 * ============================================================================
 * SCHEDULERS E2E TEST SUITE - INDEX
 * ============================================================================
 *
 * This test suite provides end-to-end testing for Scheduler CRUD operations,
 * validations, and case-insensitive name conflicts.
 *
 * TEST STRUCTURE:
 * ===============
 *
 * SETUP PHASE:
 * ------------
 * - POST /v1/extensions/iam/auth/login - Admin Login
 *
 * SECTION 1: CREATE OPERATIONS
 * -----------------------------
 * - POST /v1/extensions/staff/access-schedulers - Create Scheduler (Success)
 * - POST /v1/extensions/staff/access-schedulers - Create Scheduler (Missing Name) (400)
 * - POST /v1/extensions/staff/access-schedulers - Create Scheduler (Empty Name) (400)
 * - POST /v1/extensions/staff/access-schedulers - Create Scheduler (Duplicate Name, Case-Insensitive) (409/400)
 *
 * SECTION 2: READ OPERATIONS
 * ---------------------------
 * - GET /v1/extensions/staff/access-schedulers - List Schedulers (Success)
 *
 * SECTION 3: UPDATE OPERATIONS
 * -----------------------------
 * - PUT /v1/extensions/staff/access-schedulers/:id - Update Scheduler Name (Success)
 * - PUT /v1/extensions/staff/access-schedulers/:id - Update Scheduler to Duplicate Name (Case-Insensitive) (409/400)
 *
 * SECTION 4: AUTHENTICATION TESTS
 * --------------------------------
 * - POST /v1/extensions/staff/access-schedulers - Create Scheduler without Token (401)
 *
 * ============================================================================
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

const DEFAULT_EXTENSION = 'STAFF';

async function runTests() {
  printHeader('Schedulers E2E Tests');

  let adminToken = null;
  let createdSchedulerId = null;
  const createdSchedulerIds = [];

  // ==========================================
  // SETUP: LOGIN
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SETUP] Admin Login', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  logTest('POST /v1/extensions/iam/auth/login - Admin Login');
  try {
    const response = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
      },
    });

    if (response.status === 200 && response.body.accessToken) {
      adminToken = response.body.accessToken;
      logPass('Admin login successful');
    } else {
      logFail('Admin login', `Status: ${response.status}`);
      log('\n[ERROR] Cannot proceed without admin token', 'red');
      exit();
    }
  } catch (error) {
    logFail('Admin login', error.message);
    log('\n[ERROR] Cannot proceed without admin token', 'red');
    exit();
  }

  const authHeaders = {
    'x-tenant-id': TENANT_ID,
    Authorization: `Bearer ${adminToken}`,
  };

  // ==========================================
  // SECTION 1: CREATE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Create Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Helper: minimal valid scheduler payload
  const minimalSchedulerPayload = name => ({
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

  // Test 1: Create scheduler - Success
  logTest('POST /v1/extensions/staff/access-schedulers - Create Scheduler (Success)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/access-schedulers', {
      headers: authHeaders,
      body: minimalSchedulerPayload(`TestScheduler_${Date.now()}`),
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdSchedulerId = response.body.data.id;
      createdSchedulerIds.push(createdSchedulerId);
      logPass(
        `Scheduler created successfully with ID: ${createdSchedulerId}`,
      );
    } else {
      logFail(
        'Create scheduler',
        `Expected 201, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Create scheduler', error.message);
  }

  // Test 2: Create scheduler - Missing name
  logTest('POST /v1/extensions/staff/access-schedulers - Create Scheduler (Missing Name)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/access-schedulers', {
      headers: authHeaders,
      body: {},
    });

    if (response.status === 400) {
      logPass('Fails when name is missing');
    } else {
      logFail(
        'Create scheduler without name',
        `Expected 400, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Create scheduler without name', error.message);
  }

  // Test 3: Create scheduler - Empty name
  logTest('POST /v1/extensions/staff/access-schedulers - Create Scheduler (Empty Name)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/access-schedulers', {
      headers: authHeaders,
      body: {
        name: '',
      },
    });

    if (response.status === 400) {
      logPass('Fails when name is empty string');
    } else {
      logFail(
        'Create scheduler with empty name',
        `Expected 400, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Create scheduler with empty name', error.message);
  }

  // Test 4: Create scheduler - Case-insensitive duplicate name
  logTest(
    'POST /v1/extensions/staff/access-schedulers - Create Scheduler (Case-Insensitive Duplicate Name)',
  );
  try {
    const baseName = `CaseScheduler_${Date.now()}`;

    // Create base scheduler
    const baseResponse = await makeRequest('POST', '/v1/extensions/staff/access-schedulers', {
      headers: authHeaders,
      body: minimalSchedulerPayload(baseName.toUpperCase()),
    });

    if (
      baseResponse.status === 201 &&
      baseResponse.body.data &&
      baseResponse.body.data.id
    ) {
      createdSchedulerIds.push(baseResponse.body.data.id);

      // Attempt duplicate in different casing
      const dupResponse = await makeRequest('POST', '/v1/extensions/staff/access-schedulers', {
        headers: authHeaders,
        body: minimalSchedulerPayload(baseName.toLowerCase()),
      });

      if (dupResponse.status === 409 || dupResponse.status === 400) {
        logPass(
          `Fails when creating scheduler with same name but different casing (Status: ${dupResponse.status})`,
        );
      } else {
        logFail(
          'Create scheduler with case-insensitive duplicate name',
          `Expected 400 or 409, received ${dupResponse.status}`,
        );
      }
    } else {
      logFail(
        'Create base scheduler for case-insensitive test',
        `Expected 201, received ${baseResponse.status}`,
      );
    }
  } catch (error) {
    logFail(
      'Create scheduler with case-insensitive duplicate name',
      error.message,
    );
  }

  // ==========================================
  // SECTION 2: READ OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Read Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 5: List schedulers - Success
  logTest('GET /v1/extensions/staff/access-schedulers - List Schedulers (Success)');
  try {
    const response = await makeRequest('GET', '/v1/extensions/staff/access-schedulers', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(
        `Schedulers list retrieved successfully (${response.body.data.length} schedulers)`,
      );
    } else {
      logFail(
        'List schedulers',
        `Expected 200 with array, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('List schedulers', error.message);
  }

  // ==========================================
  // SECTION 3: UPDATE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Update Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 6: Update scheduler name - Success
  if (createdSchedulerId) {
    logTest('PUT /v1/extensions/staff/access-schedulers/:id - Update Scheduler Name (Success)');
    try {
      const response = await makeRequest(
        'PUT',
        `/v1/extensions/staff/access-schedulers/${createdSchedulerId}`,
        {
          headers: authHeaders,
          body: {
            name: `UpdatedScheduler_${Date.now()}`,
          },
        },
      );

      if (response.status === 200 && response.body.data) {
        logPass('Scheduler updated successfully');
      } else {
        logFail(
          'Update scheduler name',
          `Expected 200, received ${response.status}`,
        );
      }
    } catch (error) {
      logFail('Update scheduler name', error.message);
    }
  }

  // Test 7: Update scheduler to duplicate name (case-insensitive)
  let duplicateBaseName = `DupScheduler_${Date.now()}`;
  let baseSchedulerId = null;
  let schedulerToUpdateId = null;

  // Create base scheduler (A)
  logTest('POST /v1/extensions/staff/access-schedulers - Create Base Scheduler for Duplicate Update Test');
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/access-schedulers', {
      headers: authHeaders,
      body: minimalSchedulerPayload(duplicateBaseName),
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      baseSchedulerId = response.body.data.id;
      createdSchedulerIds.push(baseSchedulerId);
      logPass(`Base scheduler created with ID: ${baseSchedulerId}`);
    } else {
      logFail(
        'Create base scheduler for duplicate update test',
        `Expected 201, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Create base scheduler for duplicate update test', error.message);
  }

  // Create another scheduler (B) that we'll try to rename to A
  logTest('POST /v1/extensions/staff/access-schedulers - Create Scheduler to Rename (Duplicate Update Test)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/access-schedulers', {
      headers: authHeaders,
      body: minimalSchedulerPayload(`OtherScheduler_${Date.now()}`),
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      schedulerToUpdateId = response.body.data.id;
      createdSchedulerIds.push(schedulerToUpdateId);
      logPass(`Scheduler to rename created with ID: ${schedulerToUpdateId}`);
    } else {
      logFail(
        'Create scheduler to rename (duplicate update test)',
        `Expected 201, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Create scheduler to rename (duplicate update test)', error.message);
  }

  if (baseSchedulerId && schedulerToUpdateId) {
    logTest('PUT /v1/extensions/staff/access-schedulers/:id - Update Scheduler to Duplicate Name (Case-Insensitive)');
    try {
      const response = await makeRequest(
        'PUT',
        `/v1/extensions/staff/access-schedulers/${schedulerToUpdateId}`,
        {
          headers: authHeaders,
          body: {
            name: duplicateBaseName.toUpperCase(),
          },
        },
      );

      if (response.status === 409 || response.status === 400) {
        logPass(
          `Fails when updating scheduler to duplicate name (case-insensitive) (${response.status})`,
        );
      } else {
        logFail(
          'Update scheduler to duplicate name (case-insensitive)',
          `Expected 400 or 409, received ${response.status}`,
        );
      }
    } catch (error) {
      logFail('Update scheduler to duplicate name (case-insensitive)', error.message);
    }
  }

  // Test: Invalid fields value (400)
  logTest('GET /v1/extensions/staff/access-schedulers?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/v1/extensions/staff/access-schedulers?fields=invalid-field', {
      headers: authHeaders,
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
  // SECTION 4: AUTHENTICATION TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Authentication Tests', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 8: Create scheduler without token
  logTest(
    'POST /v1/extensions/staff/access-schedulers - Create Scheduler without Token (401)',
  );
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/access-schedulers', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        name: `NoTokenScheduler_${Date.now()}`,
      },
    });

    if (response.status === 401) {
      logPass('Fails to create scheduler without token (401)');
    } else {
      logFail(
        'Create scheduler without token',
        `Expected 401, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Create scheduler without token', error.message);
  }

  // PRINT SUMMARY
  printSummary();
}

runTests().catch(handleFatalError);

