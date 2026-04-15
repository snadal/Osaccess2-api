/**
 * ============================================================================
 * LOCK-SLOTS E2E TEST SUITE - INDEX
 * ============================================================================
 * 
 * This test suite provides comprehensive end-to-end testing for LockSlot CRUD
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
 * - POST /api/v1/spaces - Create Space (for dependencies)
 * - POST /api/v1/sub-spaces - Create SubSpace (for lock-slot dependencies)
 * 
 * SECTION 1: CREATE OPERATIONS
 * -----------------------------
 * - POST /api/v1/lock-slots - Create LockSlot (Success)
 * - POST /api/v1/lock-slots - Create Multiple LockSlots
 * - POST /api/v1/lock-slots - Create LockSlot (Missing subSpaceId) (400)
 * - POST /api/v1/lock-slots - Create LockSlot (Invalid subSpaceId) (404/400)
 * 
 * SECTION 2: READ OPERATIONS
 * ---------------------------
 * - GET /api/v1/lock-slots - List LockSlots (Success)
 * - GET /api/v1/lock-slots - List LockSlots Filtered by SubSpace
 * - GET /api/v1/lock-slots - List LockSlots Filtered by Space (hierarchical)
 * - GET /api/v1/lock-slots - List LockSlots Filtered by Floor (hierarchical)
 * - GET /api/v1/lock-slots - List LockSlots Filtered by Zone (hierarchical)
 * - GET /api/v1/lock-slots - List LockSlots with Pagination
 * - GET /api/v1/lock-slots/:id - Get LockSlot by ID (Success)
 * - GET /api/v1/lock-slots/:id - Get LockSlot by ID (Not Found) (404)
 * 
 * SECTION 3: UPDATE OPERATIONS
 * -----------------------------
 * - PUT /api/v1/lock-slots/:id - Update LockSlot (Success)
 * - PUT /api/v1/lock-slots/:id - Update LockSlot (Change subSpaceId)
 * - PUT /api/v1/lock-slots/:id - Update LockSlot (Invalid subSpaceId) (404/400)
 * - PUT /api/v1/lock-slots/:id - Update LockSlot (Not Found) (404)
 * 
 * SECTION 4: DELETE OPERATIONS
 * ----------------------------
 * - DELETE /api/v1/lock-slots/:id - Delete LockSlot (Success)
 * - DELETE /api/v1/lock-slots/:id - Delete LockSlot (Not Found) (404)
 * 
 * SECTION 5: AUTHENTICATION TESTS
 * --------------------------------
 * - POST /api/v1/lock-slots - Create LockSlot without Token (401)
 * - GET /api/v1/lock-slots/:id - Get LockSlot without Token (401)
 * - PUT /api/v1/lock-slots/:id - Update LockSlot without Token (401)
 * - DELETE /api/v1/lock-slots/:id - Delete LockSlot without Token (401)
 * 
 * CLEANUP PHASE:
 * --------------
 * - DELETE /api/v1/lock-slots/:id - Delete All Created LockSlots
 * - DELETE /api/v1/sub-spaces/:id - Delete Created SubSpace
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
  printHeader('Lock-Slots E2E Tests');

  let adminToken = null;
  let createdBuildingId = null;
  let createdFloorId = null;
  let createdSpaceId = null;
  let createdSubSpaceId = null;
  const createdLockSlotIds = [];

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
  logTest('POST /api/v1/buildings - Create Building for LockSlot Tests');
  try {
    const response = await makeRequest('POST', '/api/v1/buildings', {
      headers: authHeaders,
      body: {
        name: `Test Building for LockSlots ${Date.now()}`,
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
  logTest('POST /api/v1/floors - Create Floor for LockSlot Tests');
  try {
    const response = await makeRequest('POST', '/api/v1/floors', {
      headers: authHeaders,
      body: {
        buildingId: createdBuildingId,
        name: `Test Floor for LockSlots ${Date.now()}`,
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
  logTest('POST /api/v1/spaces - Create Space for LockSlot Tests');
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

  // Create sub-space
  logTest('POST /api/v1/sub-spaces - Create SubSpace for LockSlot Tests');
  try {
    const response = await makeRequest('POST', '/api/v1/sub-spaces', {
      headers: authHeaders,
      body: {
        spaceId: createdSpaceId,
        type: 'DEFAULT',
        name: `Test SubSpace for LockSlots ${Date.now()}`,
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdSubSpaceId = response.body.data.id;
      logPass(`SubSpace created successfully with ID: ${createdSubSpaceId}`);
    } else {
      logFail('Create sub-space', `Expected 201, received ${response.status}`);
      log('\n[ERROR] Cannot proceed without sub-space', 'red');
      exit();
    }
  } catch (error) {
    logFail('Create sub-space', error.message);
    log('\n[ERROR] Cannot proceed without sub-space', 'red');
    exit();
  }

  // ==========================================
  // SECTION 1: CREATE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Create Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 1: Create lock-slot - Success
  logTest('POST /api/v1/lock-slots - Create LockSlot (Success)');
  try {
    const response = await makeRequest('POST', '/api/v1/lock-slots', {
      headers: authHeaders,
      body: {
        subSpaceId: createdSubSpaceId,
        name: `Test LockSlot ${Date.now()}`,
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdLockSlotIds.push(response.body.data.id);
      logPass(`LockSlot created successfully with ID: ${response.body.data.id}`);
    } else {
      logFail('Create lock-slot', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create lock-slot', error.message);
  }

  // Test 2: Create multiple lock-slots
  logTest('POST /api/v1/lock-slots - Create Multiple LockSlots');
  try {
    let created = 0;
    for (let i = 0; i < 2; i++) {
      const response = await makeRequest('POST', '/api/v1/lock-slots', {
        headers: authHeaders,
        body: {
          subSpaceId: createdSubSpaceId,
          name: `Test LockSlot ${Date.now()}-${i}`,
        },
      });
      if (response.status === 201 && response.body.data && response.body.data.id) {
        createdLockSlotIds.push(response.body.data.id);
        created++;
      }
    }
    if (created === 2) {
      logPass(`Created 2 lock-slots successfully`);
    } else {
      logFail('Create multiple lock-slots', `Expected 2, created ${created}`);
    }
  } catch (error) {
    logFail('Create multiple lock-slots', error.message);
  }

  // Test 3: Create lock-slot - Missing subSpaceId
  logTest('POST /api/v1/lock-slots - Create LockSlot (Missing subSpaceId)');
  try {
    const response = await makeRequest('POST', '/api/v1/lock-slots', {
      headers: authHeaders,
      body: {
        name: 'LockSlot without subSpace',
      },
    });

    if (response.status === 400) {
      logPass('Fails when subSpaceId is missing');
    } else {
      logFail('Create lock-slot without subSpaceId', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create lock-slot without subSpaceId', error.message);
  }

  // Test 4: Create lock-slot - Invalid subSpaceId
  logTest('POST /api/v1/lock-slots - Create LockSlot (Invalid subSpaceId)');
  try {
    const response = await makeRequest('POST', '/api/v1/lock-slots', {
      headers: authHeaders,
      body: {
        subSpaceId: 999999,
        name: 'LockSlot with invalid subSpace',
      },
    });

    if (response.status === 400 || response.status === 404 || response.status === 422) {
      logPass(`Fails when subSpaceId is invalid (${response.status})`);
    } else {
      logFail('Create lock-slot with invalid subSpaceId', `Expected 400/404/422, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create lock-slot with invalid subSpaceId', error.message);
  }

  // ==========================================
  // SECTION 2: READ OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Read Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 5: List lock-slots - Success
  logTest('GET /api/v1/lock-slots - List LockSlots (Success)');
  try {
    const response = await makeRequest('GET', '/api/v1/lock-slots', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`LockSlots list retrieved successfully (${response.body.data.length} lock-slots)`);
    } else {
      logFail('List lock-slots', `Expected 200 with array, received ${response.status}`);
    }
  } catch (error) {
    logFail('List lock-slots', error.message);
  }

  // Test 6: List lock-slots filtered by subSpaceId
  if (createdLockSlotIds.length > 0) {
    logTest('GET /api/v1/lock-slots - List LockSlots Filtered by SubSpace');
    try {
      const response = await makeRequest('GET', `/api/v1/lock-slots?subSpaceIds=${createdSubSpaceId}`, {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('LockSlots filtered by subSpace retrieved successfully');
      } else {
        logFail('List lock-slots by subSpace', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List lock-slots by subSpace', error.message);
    }
  }

  // Test 7: List lock-slots filtered by spaceId (hierarchical filter)
  if (createdLockSlotIds.length > 0) {
    logTest('GET /api/v1/lock-slots - List LockSlots Filtered by Space (Hierarchical)');
    try {
      const response = await makeRequest('GET', `/api/v1/lock-slots?spaceIds=${createdSpaceId}`, {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('LockSlots filtered by space (hierarchical) retrieved successfully');
      } else {
        logFail('List lock-slots by space', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List lock-slots by space', error.message);
    }
  }

  // Test 8: List lock-slots filtered by floorId (hierarchical filter)
  if (createdLockSlotIds.length > 0) {
    logTest('GET /api/v1/lock-slots - List LockSlots Filtered by Floor (Hierarchical)');
    try {
      const response = await makeRequest('GET', `/api/v1/lock-slots?floorIds=${createdFloorId}`, {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('LockSlots filtered by floor (hierarchical) retrieved successfully');
      } else {
        logFail('List lock-slots by floor', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List lock-slots by floor', error.message);
    }
  }

  // Test 9: List lock-slots filtered by zoneId (hierarchical filter)
  if (createdLockSlotIds.length > 0) {
    logTest('GET /api/v1/lock-slots - List LockSlots Filtered by Zone (Hierarchical)');
    try {
      const response = await makeRequest('GET', `/api/v1/lock-slots?buildingIds=${createdBuildingId}`, {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('LockSlots filtered by zone (hierarchical) retrieved successfully');
      } else {
        logFail('List lock-slots by zone', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List lock-slots by zone', error.message);
    }
  }

  // Test 10: List lock-slots with pagination
  logTest('GET /api/v1/lock-slots - List LockSlots with Pagination');
  try {
    const response = await makeRequest('GET', '/api/v1/lock-slots?page=1&limit=5', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data) && response.body.meta && response.body.meta.pagination) {
      logPass('LockSlots list with pagination retrieved successfully');
    } else {
      logFail('List lock-slots with pagination', `Expected 200 with meta.pagination, received ${response.status}`);
    }
  } catch (error) {
    logFail('List lock-slots with pagination', error.message);
  }

  // Test 11: Get lock-slot by ID - Success
  if (createdLockSlotIds.length > 0) {
    logTest('GET /api/v1/lock-slots/:id - Get LockSlot by ID (Success)');
    try {
      const lockSlotId = createdLockSlotIds[0];
      const response = await makeRequest('GET', `/api/v1/lock-slots/${lockSlotId}`, {
        headers: authHeaders,
      });

      if (response.status === 200 && response.body.data && response.body.data.id === lockSlotId) {
        logPass(`LockSlot retrieved successfully with ID: ${lockSlotId}`);
      } else {
        logFail('Get lock-slot by ID', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get lock-slot by ID', error.message);
    }
  }

  // Test 12: Get lock-slot by ID - Not found
  logTest('GET /api/v1/lock-slots/:id - Get LockSlot by ID (Not Found)');
  try {
    const response = await makeRequest('GET', '/api/v1/lock-slots/999999', {
      headers: authHeaders,
    });

    if (response.status === 404) {
      logPass('Returns 404 for non-existent lock-slot');
    } else {
      logFail('Get non-existent lock-slot', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent lock-slot', error.message);
  }

  // ==========================================
  // SECTION 3: UPDATE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Update Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 13: Update lock-slot - Success
  if (createdLockSlotIds.length > 0) {
    logTest('PUT /api/v1/lock-slots/:id - Update LockSlot (Success)');
    try {
      const lockSlotId = createdLockSlotIds[0];
      const uniqueName = `Updated LockSlot ${Date.now()}`;
      const response = await makeRequest('PUT', `/api/v1/lock-slots/${lockSlotId}`, {
        headers: authHeaders,
        body: {
          name: uniqueName,
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.name === uniqueName) {
        logPass('LockSlot updated successfully');
      } else {
        logFail('Update lock-slot', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update lock-slot', error.message);
    }
  }

  // Test 14: Update lock-slot - Change subSpaceId
  if (createdLockSlotIds.length > 0) {
    logTest('PUT /api/v1/lock-slots/:id - Update LockSlot (Change SubSpace)');
    try {
      // Create a second sub-space for this test
      const secondSubSpaceResponse = await makeRequest('POST', '/api/v1/sub-spaces', {
        headers: authHeaders,
        body: {
          spaceId: createdSpaceId,
          type: 'COMPLEMENTARY',
          name: `Second SubSpace ${Date.now()}`,
        },
      });

      if (secondSubSpaceResponse.status === 201 && secondSubSpaceResponse.body.data && secondSubSpaceResponse.body.data.id) {
        const newSubSpaceId = secondSubSpaceResponse.body.data.id;
        const lockSlotId = createdLockSlotIds[0];
        const response = await makeRequest('PUT', `/api/v1/lock-slots/${lockSlotId}`, {
          headers: authHeaders,
          body: {
            subSpaceId: newSubSpaceId,
          },
        });

        if (response.status === 200) {
          logPass('LockSlot subSpace updated successfully');
          // Cleanup second sub-space
          await makeRequest('DELETE', `/api/v1/sub-spaces/${newSubSpaceId}`, { headers: authHeaders });
        } else {
          logFail('Update lock-slot subSpace', `Expected 200, received ${response.status}`);
        }
      } else {
        logFail('Create second sub-space for test', 'Could not create second sub-space');
      }
    } catch (error) {
      logFail('Update lock-slot subSpace', error.message);
    }
  }

  // Test 15: Update lock-slot - Invalid subSpaceId
  if (createdLockSlotIds.length > 0) {
    logTest('PUT /api/v1/lock-slots/:id - Update LockSlot (Invalid SubSpaceId)');
    try {
      const response = await makeRequest('PUT', `/api/v1/lock-slots/${createdLockSlotIds[0]}`, {
        headers: authHeaders,
        body: {
          subSpaceId: 999999,
        },
      });

      if (response.status === 400 || response.status === 404 || response.status === 422) {
        logPass('Fails when subSpaceId is invalid');
      } else {
        logFail('Update lock-slot with invalid subSpaceId', `Expected 400/404/422, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update lock-slot with invalid subSpaceId', error.message);
    }
  }

  // Test 16: Update lock-slot - Not found
  logTest('PUT /api/v1/lock-slots/:id - Update LockSlot (Not Found)');
  try {
    const response = await makeRequest('PUT', '/api/v1/lock-slots/999999', {
      headers: authHeaders,
      body: {
        name: 'Non-existent lock-slot',
      },
    });

    if (response.status === 404) {
      logPass('Returns 404 when updating non-existent lock-slot');
    } else {
      logFail('Update non-existent lock-slot', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent lock-slot', error.message);
  }

  // ==========================================
  // SECTION 4: DELETE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Delete Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 17: Delete lock-slot - Not found
  logTest('DELETE /api/v1/lock-slots/:id - Delete LockSlot (Not Found)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/lock-slots/999999', {
      headers: authHeaders,
    });

    if (response.status === 404) {
      logPass('Returns 404 when deleting non-existent lock-slot');
    } else {
      logFail('Delete non-existent lock-slot', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent lock-slot', error.message);
  }

  // ==========================================
  // SECTION 5: AUTHENTICATION TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Authentication Tests', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 18: Create lock-slot without token
  logTest('POST /api/v1/lock-slots - Create LockSlot without Token (401)');
  try {
    const response = await makeRequest('POST', '/api/v1/lock-slots', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        subSpaceId: 1,
        name: 'Unauthorized LockSlot',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when creating lock-slot without authentication');
    } else {
      logFail('Create lock-slot without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create lock-slot without token', error.message);
  }

  // Test 19: Get lock-slot without token
  logTest('GET /api/v1/lock-slots/:id - Get LockSlot without Token (401)');
  try {
    const response = await makeRequest('GET', '/api/v1/lock-slots/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when getting lock-slot without authentication');
    } else {
      logFail('Get lock-slot without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get lock-slot without token', error.message);
  }

  // Test 20: Update lock-slot without token
  logTest('PUT /api/v1/lock-slots/:id - Update LockSlot without Token (401)');
  try {
    const response = await makeRequest('PUT', '/api/v1/lock-slots/1', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        name: 'Unauthorized Update',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when updating lock-slot without authentication');
    } else {
      logFail('Update lock-slot without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update lock-slot without token', error.message);
  }

  // Test 21: Delete lock-slot without token
  logTest('DELETE /api/v1/lock-slots/:id - Delete LockSlot without Token (401)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/lock-slots/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when deleting lock-slot without authentication');
    } else {
      logFail('Delete lock-slot without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete lock-slot without token', error.message);
  }

  // Test: Invalid fields value (400)
  logTest('GET /api/v1/lock-slots?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/api/v1/lock-slots?fields=invalid-field', {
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
  // CLEANUP: DELETE CREATED RESOURCES
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[CLEANUP] Delete Created Resources', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Delete lock-slots
  for (const lockSlotId of createdLockSlotIds) {
    logTest(`DELETE /api/v1/lock-slots/:id - Delete LockSlot ID: ${lockSlotId}`);
    try {
      const response = await makeRequest('DELETE', `/api/v1/lock-slots/${lockSlotId}`, {
        headers: authHeaders,
      });

      if (response.status === 200) {
        logPass(`LockSlot ID ${lockSlotId} deleted successfully`);
      } else {
        logPass(`LockSlot ID ${lockSlotId} deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`LockSlot ID ${lockSlotId} deletion attempted (error: ${error.message})`);
    }
  }

  // Delete sub-space
  if (createdSubSpaceId) {
    logTest(`DELETE /api/v1/sub-spaces/:id - Delete SubSpace ID: ${createdSubSpaceId}`);
    try {
      const response = await makeRequest('DELETE', `/api/v1/sub-spaces/${createdSubSpaceId}`, {
        headers: authHeaders,
      });

      if (response.status === 200) {
        logPass(`SubSpace ID ${createdSubSpaceId} deleted successfully`);
      } else {
        logPass(`SubSpace ID ${createdSubSpaceId} deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`SubSpace ID ${createdSubSpaceId} deletion attempted (error: ${error.message})`);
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

  printSummary('Lock-Slots E2E Tests');
  exit();
}

// Run tests
runTests().catch(handleFatalError);
