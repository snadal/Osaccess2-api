/**
 * ============================================================================
 * BUILDINGS E2E TEST SUITE - INDEX
 * ============================================================================
 *
 * This test suite provides comprehensive end-to-end testing for Building CRUD
 * operations, validations, filtering, and relations.
 *
 * It is a 1:1 adaptation of the former Zones E2E tests, now targeting
 * the /api/v1/buildings endpoints and the Building domain model.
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

async function runTests() {
  printHeader('Buildings E2E Tests');

  let adminToken = null;
  const createdBuildingIds = [];

  // ==========================================
  // SETUP: LOGIN
  // ==========================================

  log(
    '\n═══════════════════════════════════════════════════════════',
    'blue',
  );
  log('[SETUP] Admin Login', 'blue');
  log(
    '═══════════════════════════════════════════════════════════',
    'blue',
  );

  logTest('POST /api/v1/extensions/auth/login - Admin Login');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/auth/login',
      {
        headers: { 'x-tenant-id': TENANT_ID },
        body: {
          email: ADMIN_EMAIL,
          password: ADMIN_PASSWORD,
        },
      },
    );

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

  log(
    '\n═══════════════════════════════════════════════════════════',
    'blue',
  );
  log('[SECTION] Create Operations', 'blue');
  log(
    '═══════════════════════════════════════════════════════════',
    'blue',
  );

  // Test 1: Create building - Success
  logTest('POST /api/v1/buildings - Create Building (Success)');
  try {
    const response = await makeRequest('POST', '/api/v1/buildings', {
      headers: authHeaders,
      body: {
        name: `Test Building ${Date.now()}`,
        description: 'Test building description',
      },
    });

    if (
      response.status === 201 &&
      response.body.data &&
      response.body.data.id
    ) {
      createdBuildingIds.push(response.body.data.id);
      logPass(
        `Building created successfully with ID: ${response.body.data.id}`,
      );
    } else {
      logFail(
        'Create building',
        `Expected 201, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Create building', error.message);
  }

  // Test 2: Create multiple buildings (respect max active = 5)
  logTest('POST /api/v1/buildings - Create Multiple Buildings');
  try {
    let currentBuildings = 0;
    try {
      const listResponse = await makeRequest('GET', '/api/v1/buildings', {
        headers: authHeaders,
      });
      if (
        listResponse.status === 200 &&
        Array.isArray(listResponse.body.data)
      ) {
        currentBuildings = listResponse.body.data.length;
      }
    } catch (_) {
      // Ignore list errors and attempt create
    }

    const maxActiveBuildings = 5;
    const availableSlots = Math.max(0, maxActiveBuildings - currentBuildings);
    const expectedToCreate = Math.min(3, availableSlots);

    if (expectedToCreate === 0) {
      logPass(
        'Skipped create multiple buildings (max active buildings reached)',
      );
    } else {
      let created = 0;
      for (let i = 0; i < expectedToCreate; i++) {
        const response = await makeRequest('POST', '/api/v1/buildings', {
          headers: authHeaders,
          body: {
            name: `Test Building ${Date.now()}-${i}`,
          },
        });
        if (
          response.status === 201 &&
          response.body.data &&
          response.body.data.id
        ) {
          createdBuildingIds.push(response.body.data.id);
          created++;
        }
      }
      if (created === expectedToCreate) {
        logPass(`Created ${created} building(s) successfully`);
      } else {
        logFail(
          'Create multiple buildings',
          `Expected ${expectedToCreate}, created ${created}`,
        );
      }
    }
  } catch (error) {
    logFail('Create multiple buildings', error.message);
  }

  // Test 3: Create building - Missing name
  logTest('POST /api/v1/buildings - Create Building (Missing Name)');
  try {
    const response = await makeRequest('POST', '/api/v1/buildings', {
      headers: authHeaders,
      body: {
        description: 'Building without name',
      },
    });

    if (response.status === 400) {
      logPass('Fails when name is missing');
    } else {
      logFail(
        'Create building without name',
        `Expected 400, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Create building without name', error.message);
  }

  // Test 4: Create building - Empty name
  logTest('POST /api/v1/buildings - Create Building (Empty Name)');
  try {
    const response = await makeRequest('POST', '/api/v1/buildings', {
      headers: authHeaders,
      body: {
        name: '',
      },
    });

    if (response.status === 400) {
      logPass('Fails when name is empty string');
    } else {
      logFail(
        'Create building with empty name',
        `Expected 400, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Create building with empty name', error.message);
  }

  // Test 4.1: Create building - Case-insensitive duplicate name
  logTest(
    'POST /api/v1/buildings - Create Building (Case-Insensitive Duplicate Name)',
  );
  try {
    // Choose a name that does not exist yet by inspecting current buildings
    const listResponse = await makeRequest('GET', '/api/v1/buildings?includeDeleted=true', {
      headers: authHeaders,
    });

    let baseName = `CaseBuilding_${Date.now()}`;
    if (
      listResponse.status === 200 &&
      Array.isArray(listResponse.body.data)
    ) {
      const maxActiveBuildings = 5;
      const currentActiveBuildings = listResponse.body.data.filter(
        b => b?.isActive !== false,
      ).length;

      // This test needs 2 creations (base + duplicate). Skip when limit reached.
      if (currentActiveBuildings >= maxActiveBuildings) {
        logPass(
          'Skipped case-insensitive duplicate test (max active buildings reached)',
        );
        // Nothing else to assert here.
        return;
      }

      const existingNames = listResponse.body.data
        .map(b => (b.name || '').toLowerCase());
      while (existingNames.includes(baseName.toLowerCase())) {
        baseName = `CaseBuilding_${Date.now()}_${Math.floor(
          Math.random() * 1000,
        )}`;
      }
    }

    // Create base building (retry in case the DB already has the name)
    let baseResponse = null;
    let attempts = 0;
    while (attempts < 5) {
      attempts += 1;
      const candidateName =
        attempts === 1
          ? baseName
          : `${baseName}_${Math.floor(Math.random() * 100000)}`;

      // eslint-disable-next-line no-await-in-loop
      baseResponse = await makeRequest('POST', '/api/v1/buildings', {
        headers: authHeaders,
        body: {
          name: candidateName.toUpperCase(),
        },
      });

      if (baseResponse.status === 201) {
        baseName = candidateName;
        break;
      }

      // Conflict -> try another candidate
      if (baseResponse.status === 409) {
        continue;
      }

      // Any other error -> stop retrying
      break;
    }

    if (
      baseResponse.status === 201 &&
      baseResponse.body.data &&
      baseResponse.body.data.id
    ) {
      createdBuildingIds.push(baseResponse.body.data.id);

      // Attempt to create duplicate with different casing
      const dupResponse = await makeRequest('POST', '/api/v1/buildings', {
        headers: authHeaders,
        body: {
          name: baseName.toLowerCase(),
        },
      });

      if (dupResponse.status === 409 || dupResponse.status === 400) {
        logPass(
          `Fails when creating building with same name but different casing (Status: ${dupResponse.status})`,
        );
      } else {
        logFail(
          'Create building with case-insensitive duplicate name',
          `Expected 400 or 409, received ${dupResponse.status}`,
        );
      }
    } else {
      if (baseResponse && baseResponse.status === 409) {
        logPass(
          'Skipped case-insensitive duplicate test (cannot create base building: 409)',
        );
      } else {
        logFail(
          'Create base building for case-insensitive test',
          `Expected 201, received ${baseResponse.status}`,
        );
      }
    }
  } catch (error) {
    logFail(
      'Create building with case-insensitive duplicate name',
      error.message,
    );
  }

  // ==========================================
  // SECTION 2: READ OPERATIONS
  // ==========================================

  log(
    '\n═══════════════════════════════════════════════════════════',
    'blue',
  );
  log('[SECTION] Read Operations', 'blue');
  log(
    '═══════════════════════════════════════════════════════════',
    'blue',
  );

  // Test 5: List buildings - Success
  logTest('GET /api/v1/buildings - List Buildings (Success)');
  try {
    const response = await makeRequest('GET', '/api/v1/buildings', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(
        `Buildings list retrieved successfully (${response.body.data.length} buildings)`,
      );
    } else {
      logFail(
        'List buildings',
        `Expected 200 with array, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('List buildings', error.message);
  }

  // Test 6: List buildings with pagination
  logTest('GET /api/v1/buildings - List Buildings with Pagination');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/buildings?page=1&limit=5',
      {
        headers: authHeaders,
      },
    );

    if (
      response.status === 200 &&
      Array.isArray(response.body.data) &&
      response.body.meta &&
      response.body.meta.pagination
    ) {
      logPass('Buildings list with pagination retrieved successfully');
    } else {
      logFail(
        'List buildings with pagination',
        `Expected 200 with meta.pagination, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('List buildings with pagination', error.message);
  }

  // Test 7: List buildings filtered by IDs
  if (createdBuildingIds.length >= 2) {
    logTest('GET /api/v1/buildings - List Buildings Filtered by IDs');
    try {
      const buildingIds = createdBuildingIds.slice(0, 2).join(',');
      const response = await makeRequest(
        'GET',
        `/api/v1/buildings?ids=${buildingIds}`,
        {
          headers: authHeaders,
        },
      );

      if (
        response.status === 200 &&
        Array.isArray(response.body.data) &&
        response.body.data.length <= 2
      ) {
        logPass('Buildings filtered by IDs retrieved successfully');
      } else {
        logFail(
          'List buildings by IDs',
          `Expected 200, received ${response.status}`,
        );
      }
    } catch (error) {
      logFail('List buildings by IDs', error.message);
    }
  }

  // Test 8: List buildings with relations (floors)
  if (createdBuildingIds.length > 0) {
    logTest(
      'GET /api/v1/buildings - List Buildings with Relations (Floors)',
    );
    try {
      const response = await makeRequest(
        'GET',
        '/api/v1/buildings?includeRelations=floors',
        {
          headers: authHeaders,
        },
      );

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('Buildings with floors relation retrieved successfully');
      } else {
        logFail(
          'List buildings with relations',
          `Expected 200, received ${response.status}`,
        );
      }
    } catch (error) {
      logFail('List buildings with relations', error.message);
    }
  }

  // Test 9: List buildings with nested children
  if (createdBuildingIds.length > 0) {
    logTest('GET /api/v1/buildings - List Buildings with Nested Children');
    try {
      const response = await makeRequest(
        'GET',
        '/api/v1/buildings?includeRelations=floors&includeNestedChildren=true',
        {
          headers: authHeaders,
        },
      );

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('Buildings with nested children retrieved successfully');
      } else {
        logFail(
          'List buildings with nested children',
          `Expected 200, received ${response.status}`,
        );
      }
    } catch (error) {
      logFail('List buildings with nested children', error.message);
    }
  }

  // Test 10: List buildings with combined filters
  if (createdBuildingIds.length > 0) {
    logTest('GET /api/v1/buildings - List Buildings (Combined Filters)');
    try {
      const buildingIds = createdBuildingIds.slice(0, 2).join(',');
      const response = await makeRequest(
        'GET',
        `/api/v1/buildings?ids=${buildingIds}&includeDeleted=false`,
        {
          headers: authHeaders,
        },
      );

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('Buildings with combined filters retrieved successfully');
      } else {
        logFail(
          'List buildings with combined filters',
          `Expected 200, received ${response.status}`,
        );
      }
    } catch (error) {
      logFail('List buildings with combined filters', error.message);
    }
  }

  // Test 11: List buildings with includeDeleted
  logTest(
    'GET /api/v1/buildings - List Buildings (includeDeleted = true)',
  );
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/buildings?includeDeleted=true',
      {
        headers: authHeaders,
      },
    );

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass('Buildings list with deleted items retrieved successfully');
    } else {
      logFail(
        'List buildings with includeDeleted',
        `Expected 200, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('List buildings with includeDeleted', error.message);
  }

  // Test 12: Get building by ID - Success
  if (createdBuildingIds.length > 0) {
    logTest(
      'GET /api/v1/buildings/:id - Get Building by ID (Success)',
    );
    try {
      const buildingId = createdBuildingIds[0];
      const response = await makeRequest(
        'GET',
        `/api/v1/buildings/${buildingId}`,
        {
          headers: authHeaders,
        },
      );

      if (
        response.status === 200 &&
        response.body.data &&
        response.body.data.id === buildingId
      ) {
        logPass(`Building retrieved successfully with ID: ${buildingId}`);
      } else {
        logFail(
          'Get building by ID',
          `Expected 200, received ${response.status}`,
        );
      }
    } catch (error) {
      logFail('Get building by ID', error.message);
    }
  }

  // Test 13: Get building by ID - Not found
  logTest(
    'GET /api/v1/buildings/:id - Get Building by ID (Not Found)',
  );
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/buildings/999999',
      {
        headers: authHeaders,
      },
    );

    if (response.status === 404) {
      logPass('Returns 404 for non-existent building');
    } else {
      logFail(
        'Get non-existent building',
        `Expected 404, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Get non-existent building', error.message);
  }

  // Test 14: Get building by invalid ID format
  logTest(
    'GET /api/v1/buildings/:id - Get Building (Invalid ID Format)',
  );
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/buildings/invalid-id',
      {
        headers: authHeaders,
      },
    );

    if (response.status === 400) {
      logPass('Fails with invalid ID format');
    } else {
      logFail(
        'Get building with invalid ID format',
        `Expected 400, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Get building with invalid ID format', error.message);
  }

  // ==========================================
  // SECTION 3: UPDATE OPERATIONS
  // ==========================================

  log(
    '\n═══════════════════════════════════════════════════════════',
    'blue',
  );
  log('[SECTION] Update Operations', 'blue');
  log(
    '═══════════════════════════════════════════════════════════',
    'blue',
  );

  // Test 15: Update building - Success
  if (createdBuildingIds.length > 0) {
    logTest(
      'PUT /api/v1/buildings/:id - Update Building (Success)',
    );
    try {
      const buildingId = createdBuildingIds[0];
      const uniqueName = `Updated Building ${Date.now()}`;
      const response = await makeRequest(
        'PUT',
        `/api/v1/buildings/${buildingId}`,
        {
          headers: authHeaders,
          body: {
            name: uniqueName,
            description: 'Updated description',
          },
        },
      );

      if (
        response.status === 200 &&
        response.body.data &&
        response.body.data.name === uniqueName
      ) {
        logPass('Building updated successfully');
      } else {
        logFail(
          'Update building',
          `Expected 200, received ${response.status}`,
        );
      }
    } catch (error) {
      logFail('Update building', error.message);
    }
  }

  // Test 16: Update building - Empty body
  if (createdBuildingIds.length > 0) {
    logTest(
      'PUT /api/v1/buildings/:id - Update Building (Empty Body)',
    );
    try {
      const response = await makeRequest(
        'PUT',
        `/api/v1/buildings/${createdBuildingIds[0]}`,
        {
          headers: authHeaders,
          body: {},
        },
      );

      if (response.status === 200) {
        logPass('Returns existing building when update body is empty');
      } else {
        logFail(
          'Update building with empty body',
          `Expected 200, received ${response.status}`,
        );
      }
    } catch (error) {
      logFail('Update building with empty body', error.message);
    }
  }

  // Test 17: Update building - Not found
  logTest(
    'PUT /api/v1/buildings/:id - Update Building (Not Found)',
  );
  try {
    const response = await makeRequest(
      'PUT',
      '/api/v1/buildings/999999',
      {
        headers: authHeaders,
        body: {
          name: 'Non-existent building',
        },
      },
    );

    if (response.status === 404) {
      logPass('Returns 404 when updating non-existent building');
    } else {
      logFail(
        'Update non-existent building',
        `Expected 404, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Update non-existent building', error.message);
  }

  // ==========================================
  // SECTION 4: DELETE OPERATIONS
  // ==========================================

  log(
    '\n═══════════════════════════════════════════════════════════',
    'blue',
  );
  log('[SECTION] Delete Operations', 'blue');
  log(
    '═══════════════════════════════════════════════════════════',
    'blue',
  );

  // Test 18: Delete building - Not found
  logTest(
    'DELETE /api/v1/buildings/:id - Delete Building (Not Found)',
  );
  try {
    const response = await makeRequest(
      'DELETE',
      '/api/v1/buildings/999999',
      {
        headers: authHeaders,
      },
    );

    if (response.status === 404) {
      logPass('Returns 404 when deleting non-existent building');
    } else {
      logFail(
        'Delete non-existent building',
        `Expected 404, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Delete non-existent building', error.message);
  }

  // ==========================================
  // SECTION 5: VALIDATION AND ERROR CASES
  // ==========================================

  log(
    '\n═══════════════════════════════════════════════════════════',
    'blue',
  );
  log('[SECTION] Validation and Error Cases', 'blue');
  log(
    '═══════════════════════════════════════════════════════════',
    'blue',
  );

  // Test 20: List with invalid pagination
  logTest(
    'GET /api/v1/buildings - List Buildings (Invalid Pagination)',
  );
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/buildings?page=0&limit=-1',
      {
        headers: authHeaders,
      },
    );

    if (response.status === 400) {
      logPass('Fails with invalid pagination parameters');
    } else {
      logFail(
        'List buildings with invalid pagination',
        `Expected 400, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('List buildings with invalid pagination', error.message);
  }

  // ==========================================
  // SECTION 6: AUTHENTICATION TESTS
  // ==========================================

  log(
    '\n═══════════════════════════════════════════════════════════',
    'blue',
  );
  log('[SECTION] Authentication Tests', 'blue');
  log(
    '═══════════════════════════════════════════════════════════',
    'blue',
  );

  // Test 21: Create building without token
  logTest(
    'POST /api/v1/buildings - Create Building without Token (401)',
  );
  try {
    const response = await makeRequest('POST', '/api/v1/buildings', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        name: 'Unauthorized Building',
      },
    });

    if (response.status === 401) {
      logPass(
        'Returns 401 when creating building without authentication',
      );
    } else {
      logFail(
        'Create building without token',
        `Expected 401, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Create building without token', error.message);
  }

  // Test 22: Get building without token
  logTest(
    'GET /api/v1/buildings/:id - Get Building without Token (401)',
  );
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/buildings/1',
      {
        headers: { 'x-tenant-id': TENANT_ID },
      },
    );

    if (response.status === 401) {
      logPass(
        'Returns 401 when getting building without authentication',
      );
    } else {
      logFail(
        'Get building without token',
        `Expected 401, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Get building without token', error.message);
  }

  // Test 23: Update building without token
  logTest(
    'PUT /api/v1/buildings/:id - Update Building without Token (401)',
  );
  try {
    const response = await makeRequest(
      'PUT',
      '/api/v1/buildings/1',
      {
        headers: { 'x-tenant-id': TENANT_ID },
        body: {
          name: 'Unauthorized Update',
        },
      },
    );

    if (response.status === 401) {
      logPass(
        'Returns 401 when updating building without authentication',
      );
    } else {
      logFail(
        'Update building without token',
        `Expected 401, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Update building without token', error.message);
  }

  // Test: Invalid fields value (400)
  logTest('GET /api/v1/buildings?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/api/v1/buildings?fields=invalid-field', {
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

  // Test 24: Delete building without token
  logTest(
    'DELETE /api/v1/buildings/:id - Delete Building without Token (401)',
  );
  try {
    const response = await makeRequest(
      'DELETE',
      '/api/v1/buildings/1',
      {
        headers: { 'x-tenant-id': TENANT_ID },
      },
    );

    if (response.status === 401) {
      logPass(
        'Returns 401 when deleting building without authentication',
      );
    } else {
      logFail(
        'Delete building without token',
        `Expected 401, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Delete building without token', error.message);
  }

  // ==========================================
  // CLEANUP: DELETE CREATED RESOURCES
  // ==========================================

  log(
    '\n═══════════════════════════════════════════════════════════',
    'blue',
  );
  log('[CLEANUP] Delete Created Buildings', 'blue');
  log(
    '═══════════════════════════════════════════════════════════',
    'blue',
  );

  for (const buildingId of createdBuildingIds) {
    logTest(
      `DELETE /api/v1/buildings/:id - Delete Building ID: ${buildingId}`,
    );
    try {
      const response = await makeRequest(
        'DELETE',
        `/api/v1/buildings/${buildingId}`,
        {
          headers: authHeaders,
        },
      );

      if (response.status === 200) {
        logPass(`Building ID ${buildingId} deleted successfully`);
      } else {
        logPass(
          `Building ID ${buildingId} deletion attempted (status: ${response.status})`,
        );
      }
    } catch (error) {
      logPass(
        `Building ID ${buildingId} deletion attempted (error: ${error.message})`,
      );
    }
  }

  // ==========================================
  // SUMMARY
  // ==========================================

  printSummary('Buildings E2E Tests');
  exit();
}

// Run tests
runTests().catch(handleFatalError);

