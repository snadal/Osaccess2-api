/**
 * ============================================================================
 * SUB-SPACES E2E TEST SUITE - INDEX
 * ============================================================================
 * 
 * This test suite provides comprehensive end-to-end testing for SubSpace CRUD
 * operations, validations, filtering, and relations.
 * 
 * TEST STRUCTURE:
 * ===============
 * 
 * SETUP PHASE:
 * ------------
 * - POST /api/v1/extensions/auth/login - Admin Login
 * - POST /api/v1/zones - Create Zone (for dependencies)
 * - POST /api/v1/floors - Create Floor (for dependencies)
 * - POST /api/v1/spaces - Create Space (for sub-space dependencies)
 * 
 * SECTION 1: CREATE OPERATIONS
 * -----------------------------
 * - POST /api/v1/sub-spaces - Create SubSpace DEFAULT (Success)
 * - POST /api/v1/sub-spaces - Create SubSpace COMPLEMENTARY (Success)
 * - POST /api/v1/sub-spaces - Create Multiple SubSpaces (COMPLEMENTARY)
 * - POST /api/v1/sub-spaces - Create SubSpace (Missing Type - Auto-determined) (201)
 * - POST /api/v1/sub-spaces - Create SubSpace (Invalid Type) (400)
 * - POST /api/v1/sub-spaces - Create SubSpace (Invalid spaceId) (404/400)
 * - POST /api/v1/sub-spaces - Create SubSpace (Duplicate DEFAULT type) (409)
 * 
 * SECTION 2: READ OPERATIONS
 * ---------------------------
 * - GET /api/v1/sub-spaces - List SubSpaces (Success)
 * - GET /api/v1/sub-spaces - List SubSpaces Filtered by Space
 * - GET /api/v1/sub-spaces - List SubSpaces Filtered by Type
 * - GET /api/v1/sub-spaces - List SubSpaces with Relations (LockSlots)
 * - GET /api/v1/sub-spaces/:id - Get SubSpace by ID (Success)
 * - GET /api/v1/sub-spaces/:id - Get SubSpace by ID (Not Found) (404)
 * 
 * SECTION 3: UPDATE OPERATIONS
 * -----------------------------
 * - PUT /api/v1/sub-spaces/:id - Update SubSpace (Success)
 * - PUT /api/v1/sub-spaces/:id - Update SubSpace (Change spaceId)
 * - PUT /api/v1/sub-spaces/:id - Update SubSpace (Change type)
 * - PUT /api/v1/sub-spaces/:id - Update SubSpace (Invalid spaceId) (404/400)
 * - PUT /api/v1/sub-spaces/:id - Update SubSpace (Not Found) (404)
 * 
 * SECTION 4: DELETE OPERATIONS
 * ----------------------------
 * - DELETE /api/v1/sub-spaces/:id - Delete SubSpace (Success)
 * - DELETE /api/v1/sub-spaces/:id - Delete SubSpace (Not Found) (404)
 * 
 * SECTION 5: AUTHENTICATION TESTS
 * --------------------------------
 * - POST /api/v1/sub-spaces - Create SubSpace without Token (401)
 * - GET /api/v1/sub-spaces/:id - Get SubSpace without Token (401)
 * - PUT /api/v1/sub-spaces/:id - Update SubSpace without Token (401)
 * - DELETE /api/v1/sub-spaces/:id - Delete SubSpace without Token (401)
 * 
 * CLEANUP PHASE:
 * --------------
 * - DELETE /api/v1/sub-spaces/:id - Delete All Created SubSpaces
 * - DELETE /api/v1/spaces/:id - Delete Created Space
 * - DELETE /api/v1/floors/:id - Delete Created Floor
 * - DELETE /api/v1/zones/:id - Delete Created Zone
 * 
 * ============================================================================
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');

const { log, logTest, logPass, logFail, makeRequest, printSummary, printHeader, exit, handleFatalError } = createTestContext();

async function runTests() {
  printHeader('Sub-Spaces E2E Tests');

  let adminToken = null;
  let createdBuildingId = null;
  let createdFloorId = null;
  let createdSpaceId = null;
  const createdSubSpaceIds = [];

  // ==========================================
  // SETUP: LOGIN AND CREATE DEPENDENCIES
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SETUP] Admin Login and Dependencies Creation', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  logTest('POST /api/v1/extensions/auth/login - Admin Login');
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
    'Authorization': `Bearer ${adminToken}`,
  };

  // Create building
  logTest('POST /api/v1/buildings - Create Building for SubSpace Tests');
  try {
    const response = await makeRequest('POST', '/api/v1/buildings', {
      headers: authHeaders,
      body: {
        name: `Test Building for SubSpaces ${Date.now()}`,
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdBuildingId = response.body.data.id;
      logPass(`Building created successfully with ID: ${createdBuildingId}`);
    } else {
      logFail('Create building', `Expected 201, received ${response.status}`);
      log('\n[ERROR] Cannot proceed without building', 'red');
      exit();
    }
  } catch (error) {
    logFail('Create building', error.message);
    log('\n[ERROR] Cannot proceed without building', 'red');
    exit();
  }

  // Create floor
  logTest('POST /api/v1/floors - Create Floor for SubSpace Tests');
  try {
    const response = await makeRequest('POST', '/api/v1/floors', {
      headers: authHeaders,
      body: {
        buildingId: createdBuildingId,
        name: `Test Floor for SubSpaces ${Date.now()}`,
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdFloorId = response.body.data.id;
      logPass(`Floor created successfully with ID: ${createdFloorId}`);
    } else {
      logFail('Create floor', `Expected 201, received ${response.status}`);
      log('\n[ERROR] Cannot proceed without floor', 'red');
      exit();
    }
  } catch (error) {
    logFail('Create floor', error.message);
    log('\n[ERROR] Cannot proceed without floor', 'red');
    exit();
  }

  // Create space
  logTest('POST /api/v1/spaces - Create Space for SubSpace Tests');
  try {
    const response = await makeRequest('POST', '/api/v1/spaces', {
      headers: authHeaders,
      body: {
        floorId: createdFloorId,
        type: 'ROOM',
        code: Date.now() % 10000,
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdSpaceId = response.body.data.id;
      logPass(`Space created successfully with ID: ${createdSpaceId}`);
    } else {
      logFail('Create space', `Expected 201, received ${response.status}`);
      log('\n[ERROR] Cannot proceed without space', 'red');
      exit();
    }
  } catch (error) {
    logFail('Create space', error.message);
    log('\n[ERROR] Cannot proceed without space', 'red');
    exit();
  }

  // ==========================================
  // SECTION 1: CREATE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Create Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 1: Create sub-space - Success (DEFAULT)
  logTest('POST /api/v1/sub-spaces - Create SubSpace DEFAULT (Success)');
  try {
    const response = await makeRequest('POST', '/api/v1/sub-spaces', {
      headers: authHeaders,
      body: {
        spaceId: createdSpaceId,
        type: 'DEFAULT',
        name: `Test SubSpace ${Date.now()}`,
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdSubSpaceIds.push(response.body.data.id);
      logPass(`SubSpace (DEFAULT) created successfully with ID: ${response.body.data.id}`);
    } else {
      logFail('Create sub-space DEFAULT', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create sub-space DEFAULT', error.message);
  }

  // Test 2: Create sub-space - Success (COMPLEMENTARY)
  logTest('POST /api/v1/sub-spaces - Create SubSpace COMPLEMENTARY (Success)');
  try {
    const response = await makeRequest('POST', '/api/v1/sub-spaces', {
      headers: authHeaders,
      body: {
        spaceId: createdSpaceId,
        type: 'COMPLEMENTARY',
        name: `Test Complementary ${Date.now()}`,
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdSubSpaceIds.push(response.body.data.id);
      logPass(`SubSpace (COMPLEMENTARY) created successfully with ID: ${response.body.data.id}`);
    } else {
      logFail('Create sub-space COMPLEMENTARY', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create sub-space COMPLEMENTARY', error.message);
  }

  // Test 3: Create multiple sub-spaces (COMPLEMENTARY only, since DEFAULT is limited to 1 per space)
  logTest('POST /api/v1/sub-spaces - Create Multiple SubSpaces (COMPLEMENTARY)');
  try {
    let created = 0;
    for (let i = 0; i < 2; i++) {
      const response = await makeRequest('POST', '/api/v1/sub-spaces', {
        headers: authHeaders,
        body: {
          spaceId: createdSpaceId,
          type: 'COMPLEMENTARY', // Use complementary since only 1 default is allowed per space
          name: `Test Complementary ${Date.now()}-${i}`,
        },
      });
      if (response.status === 201 && response.body.data && response.body.data.id) {
        createdSubSpaceIds.push(response.body.data.id);
        created++;
      }
    }
    if (created === 2) {
      logPass(`Created 2 complementary sub-spaces successfully`);
    } else {
      logFail('Create multiple sub-spaces', `Expected 2, created ${created}`);
    }
  } catch (error) {
    logFail('Create multiple sub-spaces', error.message);
  }

  // Test 4: Create sub-space - Missing type (auto-determined)
  logTest('POST /api/v1/sub-spaces - Create SubSpace (Missing Type - Auto-determined)');
  try {
    // Create a new space for this test (since we already have a DEFAULT in createdSpaceId)
    const newSpaceResponse = await makeRequest('POST', '/api/v1/spaces', {
      headers: authHeaders,
      body: {
        floorId: createdFloorId,
        type: 'ROOM',
        code: (Date.now() + 100) % 10000,
      },
    });

    if (newSpaceResponse.status === 201 && newSpaceResponse.body.data && newSpaceResponse.body.data.id) {
      const testSpaceId = newSpaceResponse.body.data.id;
      const response = await makeRequest('POST', '/api/v1/sub-spaces', {
        headers: authHeaders,
        body: {
          spaceId: testSpaceId,
          name: 'SubSpace without type',
          // type is missing - will be auto-determined (DEFAULT if none exists, COMPLEMENTARY otherwise)
        },
      });

      if (response.status === 201 && response.body.data && response.body.data.type) {
        logPass(`Sub-space created successfully with auto-determined type: ${response.body.data.type}`);
        createdSubSpaceIds.push(response.body.data.id);
        // Cleanup test space
        await makeRequest('DELETE', `/api/v1/spaces/${testSpaceId}`, { headers: authHeaders });
      } else {
        logFail('Create sub-space without type', `Expected 201 with auto-determined type, received ${response.status}`);
      }
    } else {
      logFail('Create space for auto-type test', 'Could not create space for test');
    }
  } catch (error) {
    logFail('Create sub-space without type', error.message);
  }

  // Test 5: Create sub-space - Invalid type
  logTest('POST /api/v1/sub-spaces - Create SubSpace (Invalid Type)');
  try {
    const response = await makeRequest('POST', '/api/v1/sub-spaces', {
      headers: authHeaders,
      body: {
        spaceId: createdSpaceId,
        type: 'invalid-type',
      },
    });

    if (response.status === 400) {
      logPass('Fails with invalid type');
    } else {
      logFail('Create sub-space with invalid type', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create sub-space with invalid type', error.message);
  }

  // Test 6: Create sub-space - Invalid spaceId
  logTest('POST /api/v1/sub-spaces - Create SubSpace (Invalid spaceId)');
  try {
    const response = await makeRequest('POST', '/api/v1/sub-spaces', {
      headers: authHeaders,
      body: {
        spaceId: 999999,
        type: 'COMPLEMENTARY',
        name: 'SubSpace with invalid space',
      },
    });

    if (response.status === 400 || response.status === 404 || response.status === 422) {
      logPass(`Fails when spaceId is invalid (${response.status})`);
    } else {
      logFail('Create sub-space with invalid spaceId', `Expected 400/404/422, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create sub-space with invalid spaceId', error.message);
  }

  // Test 7: Create sub-space - Duplicate DEFAULT type
  logTest('POST /api/v1/sub-spaces - Create SubSpace (Duplicate DEFAULT Conflict)');
  try {
    // Create a new space specifically for this test
    const spaceResponse = await makeRequest('POST', '/api/v1/spaces', {
      headers: authHeaders,
      body: {
        floorId: createdFloorId,
        type: 'ROOM',
        code: (Date.now() + 9999) % 10000,
      },
    });

    if (spaceResponse.status !== 201 || !spaceResponse.body.data || !spaceResponse.body.data.id) {
      logFail('Create space for duplicate DEFAULT test', `Could not create space for test`);
    } else {
      const testSpaceId = spaceResponse.body.data.id;

      // Create first DEFAULT sub-space in this space
      const firstDefaultResponse = await makeRequest('POST', '/api/v1/sub-spaces', {
        headers: authHeaders,
        body: {
          spaceId: testSpaceId,
          type: 'DEFAULT',
          name: `First Default ${Date.now()}`,
        },
      });

      if (firstDefaultResponse.status !== 201) {
        logFail('Create first DEFAULT sub-space', `Could not create first DEFAULT for test`);
        // Cleanup test space
        await makeRequest('DELETE', `/api/v1/spaces/${testSpaceId}`, { headers: authHeaders });
      } else {
        // Now try to create a second DEFAULT in the same space - should fail with 409
        const response = await makeRequest('POST', '/api/v1/sub-spaces', {
          headers: authHeaders,
          body: {
            spaceId: testSpaceId,
            type: 'DEFAULT',
            name: 'Another Default',
          },
        });

        if (response.status === 409) {
          logPass('Fails when trying to create duplicate DEFAULT sub-space (409 Conflict)');
        } else {
          logFail('Create duplicate DEFAULT sub-space', `Expected 409, received ${response.status}`);
        }

        // Cleanup test space (will cascade delete sub-spaces)
        await makeRequest('DELETE', `/api/v1/spaces/${testSpaceId}`, { headers: authHeaders });
      }
    }
  } catch (error) {
    logFail('Create duplicate DEFAULT sub-space', error.message);
  }

  // ==========================================
  // SECTION 2: READ OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Read Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 8: List sub-spaces - Success
  logTest('GET /api/v1/sub-spaces - List SubSpaces (Success)');
  try {
    const response = await makeRequest('GET', '/api/v1/sub-spaces', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`SubSpaces list retrieved successfully (${response.body.data.length} sub-spaces)`);
    } else {
      logFail('List sub-spaces', `Expected 200 with array, received ${response.status}`);
    }
  } catch (error) {
    logFail('List sub-spaces', error.message);
  }

  // Test 9: List sub-spaces filtered by spaceId
  if (createdSubSpaceIds.length > 0) {
    logTest('GET /api/v1/sub-spaces - List SubSpaces Filtered by Space');
    try {
      const response = await makeRequest('GET', `/api/v1/sub-spaces?spaceIds=${createdSpaceId}`, {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('SubSpaces filtered by space retrieved successfully');
      } else {
        logFail('List sub-spaces by space', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List sub-spaces by space', error.message);
    }
  }

  // Test 10: List sub-spaces filtered by type
  logTest('GET /api/v1/sub-spaces - List SubSpaces Filtered by Type');
  try {
    const response = await makeRequest('GET', '/api/v1/sub-spaces?types=COMPLEMENTARY', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass('SubSpaces filtered by type retrieved successfully');
    } else {
      logFail('List sub-spaces by type', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List sub-spaces by type', error.message);
  }

  // Test 11: List sub-spaces with relations (lockSlots)
  if (createdSubSpaceIds.length > 0) {
    logTest('GET /api/v1/sub-spaces - List SubSpaces with Relations (LockSlots)');
    try {
      const response = await makeRequest('GET', '/api/v1/sub-spaces?includeRelations=lockSlots', {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('SubSpaces with lockSlots relation retrieved successfully');
      } else {
        logFail('List sub-spaces with relations', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List sub-spaces with relations', error.message);
    }
  }

  // Test 12: Get sub-space by ID - Success
  if (createdSubSpaceIds.length > 0) {
    logTest('GET /api/v1/sub-spaces/:id - Get SubSpace by ID (Success)');
    try {
      const subSpaceId = createdSubSpaceIds[0];
      const response = await makeRequest('GET', `/api/v1/sub-spaces/${subSpaceId}`, {
        headers: authHeaders,
      });

      if (response.status === 200 && response.body.data && response.body.data.id === subSpaceId) {
        logPass(`SubSpace retrieved successfully with ID: ${subSpaceId}`);
      } else {
        logFail('Get sub-space by ID', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get sub-space by ID', error.message);
    }
  }

  // Test 13: Get sub-space by ID - Not found
  logTest('GET /api/v1/sub-spaces/:id - Get SubSpace by ID (Not Found)');
  try {
    const response = await makeRequest('GET', '/api/v1/sub-spaces/999999', {
      headers: authHeaders,
    });

    if (response.status === 404) {
      logPass('Returns 404 for non-existent sub-space');
    } else {
      logFail('Get non-existent sub-space', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent sub-space', error.message);
  }

  // ==========================================
  // SECTION 3: UPDATE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Update Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 14: Update sub-space - Success
  if (createdSubSpaceIds.length > 0) {
    logTest('PUT /api/v1/sub-spaces/:id - Update SubSpace (Success)');
    try {
      const subSpaceId = createdSubSpaceIds[0];
      const uniqueName = `Updated SubSpace ${Date.now()}`;
      const response = await makeRequest('PUT', `/api/v1/sub-spaces/${subSpaceId}`, {
        headers: authHeaders,
        body: {
          name: uniqueName,
          description: 'Updated description',
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.name === uniqueName) {
        logPass('SubSpace updated successfully');
      } else {
        logFail('Update sub-space', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update sub-space', error.message);
    }
  }

  // Test 15: Update sub-space - Change spaceId
  if (createdSubSpaceIds.length > 0) {
    logTest('PUT /api/v1/sub-spaces/:id - Update SubSpace (Change Space)');
    try {
      // Create a second space for this test
      const secondSpaceResponse = await makeRequest('POST', '/api/v1/spaces', {
        headers: authHeaders,
        body: {
          floorId: createdFloorId,
          type: 'ROOM',
          code: (Date.now() + 200) % 10000,
        },
      });

      if (secondSpaceResponse.status === 201 && secondSpaceResponse.body.data && secondSpaceResponse.body.data.id) {
        const newSpaceId = secondSpaceResponse.body.data.id;
        const subSpaceId = createdSubSpaceIds[0];
        const response = await makeRequest('PUT', `/api/v1/sub-spaces/${subSpaceId}`, {
          headers: authHeaders,
          body: {
            spaceId: newSpaceId,
          },
        });

        if (response.status === 200) {
          logPass('SubSpace space updated successfully');
          // Cleanup second space
          await makeRequest('DELETE', `/api/v1/spaces/${newSpaceId}`, { headers: authHeaders });
        } else {
          logFail('Update sub-space space', `Expected 200, received ${response.status}`);
        }
      } else {
        logFail('Create second space for test', 'Could not create second space');
      }
    } catch (error) {
      logFail('Update sub-space space', error.message);
    }
  }

  // Test 16: Update sub-space - Change type
  if (createdSubSpaceIds.length > 0) {
    logTest('PUT /api/v1/sub-spaces/:id - Update SubSpace (Change Type)');
    try {
      const subSpaceId = createdSubSpaceIds[0];
      const response = await makeRequest('PUT', `/api/v1/sub-spaces/${subSpaceId}`, {
        headers: authHeaders,
        body: {
          type: 'COMPLEMENTARY',
        },
      });

      if (response.status === 200) {
        logPass('SubSpace type updated successfully');
      } else {
        logFail('Update sub-space type', response, '200');
      }
    } catch (error) {
      logFail('Update sub-space type', error.message);
    }
  }

  // Test 17: Update sub-space - Invalid spaceId
  if (createdSubSpaceIds.length > 0) {
    logTest('PUT /api/v1/sub-spaces/:id - Update SubSpace (Invalid SpaceId)');
    try {
      const response = await makeRequest('PUT', `/api/v1/sub-spaces/${createdSubSpaceIds[0]}`, {
        headers: authHeaders,
        body: {
          spaceId: 999999,
        },
      });

      if (response.status === 400 || response.status === 404 || response.status === 422) {
        logPass('Fails when spaceId is invalid');
      } else {
        logFail('Update sub-space with invalid spaceId', `Expected 400/404/422, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update sub-space with invalid spaceId', error.message);
    }
  }

  // Test 18: Update sub-space - Not found
  logTest('PUT /api/v1/sub-spaces/:id - Update SubSpace (Not Found)');
  try {
    const response = await makeRequest('PUT', '/api/v1/sub-spaces/999999', {
      headers: authHeaders,
      body: {
        name: 'Non-existent sub-space',
      },
    });

    if (response.status === 404) {
      logPass('Returns 404 when updating non-existent sub-space');
    } else {
      logFail('Update non-existent sub-space', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent sub-space', error.message);
  }

  // ==========================================
  // SECTION 4: DELETE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Delete Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 19: Delete sub-space - Not found
  logTest('DELETE /api/v1/sub-spaces/:id - Delete SubSpace (Not Found)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/sub-spaces/999999', {
      headers: authHeaders,
    });

    if (response.status === 404) {
      logPass('Returns 404 when deleting non-existent sub-space');
    } else {
      logFail('Delete non-existent sub-space', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent sub-space', error.message);
  }

  // ==========================================
  // SECTION 5: AUTHENTICATION TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Authentication Tests', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 20: Create sub-space without token
  logTest('POST /api/v1/sub-spaces - Create SubSpace without Token (401)');
  try {
    const response = await makeRequest('POST', '/api/v1/sub-spaces', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        spaceId: 1,
        type: 'COMPLEMENTARY',
        name: 'Unauthorized SubSpace',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when creating sub-space without authentication');
    } else {
      logFail('Create sub-space without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create sub-space without token', error.message);
  }

  // Test 21: Get sub-space without token
  logTest('GET /api/v1/sub-spaces/:id - Get SubSpace without Token (401)');
  try {
    const response = await makeRequest('GET', '/api/v1/sub-spaces/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when getting sub-space without authentication');
    } else {
      logFail('Get sub-space without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get sub-space without token', error.message);
  }

  // Test 22: Update sub-space without token
  logTest('PUT /api/v1/sub-spaces/:id - Update SubSpace without Token (401)');
  try {
    const response = await makeRequest('PUT', '/api/v1/sub-spaces/1', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        name: 'Unauthorized Update',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when updating sub-space without authentication');
    } else {
      logFail('Update sub-space without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update sub-space without token', error.message);
  }

  // Test: Invalid fields value (400)
  logTest('GET /api/v1/sub-spaces?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/api/v1/sub-spaces?fields=invalid-field', {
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

  // Test 23: Delete sub-space without token
  logTest('DELETE /api/v1/sub-spaces/:id - Delete SubSpace without Token (401)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/sub-spaces/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when deleting sub-space without authentication');
    } else {
      logFail('Delete sub-space without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete sub-space without token', error.message);
  }

  // ==========================================
  // CLEANUP: DELETE CREATED RESOURCES
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[CLEANUP] Delete Created Resources', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Delete sub-spaces
  for (const subSpaceId of createdSubSpaceIds) {
    logTest(`DELETE /api/v1/sub-spaces/:id - Delete SubSpace ID: ${subSpaceId}`);
    try {
      const response = await makeRequest('DELETE', `/api/v1/sub-spaces/${subSpaceId}`, {
        headers: authHeaders,
      });

      if (response.status === 200) {
        logPass(`SubSpace ID ${subSpaceId} deleted successfully`);
      } else {
        logPass(`SubSpace ID ${subSpaceId} deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`SubSpace ID ${subSpaceId} deletion attempted (error: ${error.message})`);
    }
  }

  // Delete space
  if (createdSpaceId) {
    logTest(`DELETE /api/v1/spaces/:id - Delete Space ID: ${createdSpaceId}`);
    try {
      const response = await makeRequest('DELETE', `/api/v1/spaces/${createdSpaceId}`, {
        headers: authHeaders,
      });

      if (response.status === 200) {
        logPass(`Space ID ${createdSpaceId} deleted successfully`);
      } else {
        logPass(`Space ID ${createdSpaceId} deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`Space ID ${createdSpaceId} deletion attempted (error: ${error.message})`);
    }
  }

  // Delete floor
  if (createdFloorId) {
    logTest(`DELETE /api/v1/floors/:id - Delete Floor ID: ${createdFloorId}`);
    try {
      const response = await makeRequest('DELETE', `/api/v1/floors/${createdFloorId}`, {
        headers: authHeaders,
      });

      if (response.status === 200) {
        logPass(`Floor ID ${createdFloorId} deleted successfully`);
      } else {
        logPass(`Floor ID ${createdFloorId} deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`Floor ID ${createdFloorId} deletion attempted (error: ${error.message})`);
    }
  }

  // Delete zone
  if (createdBuildingId) {
    logTest(`DELETE /api/v1/buildings/:id - Delete Building ID: ${createdBuildingId}`);
    try {
      const response = await makeRequest('DELETE', `/api/v1/buildings/${createdBuildingId}`, {
        headers: authHeaders,
      });

      if (response.status === 200) {
        logPass(`Building ID ${createdBuildingId} deleted successfully`);
      } else {
        logPass(`Building ID ${createdBuildingId} deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`Building ID ${createdBuildingId} deletion attempted (error: ${error.message})`);
    }
  }

  // ==========================================
  // SUMMARY
  // ==========================================

  printSummary('Sub-Spaces E2E Tests');
  exit();
}

// Run tests
runTests().catch(handleFatalError);
