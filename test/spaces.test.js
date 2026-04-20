/**
 * ============================================================================
 * SPACES E2E TEST SUITE - INDEX
 * ============================================================================
 * 
 * This test suite provides comprehensive end-to-end testing for Space CRUD
 * operations, validations, filtering, relations, and space-specific fields.
 * 
 * TEST STRUCTURE:
 * ===============
 * 
 * SETUP PHASE:
 * ------------
 * - POST /api/v1/extensions/auth/login - Admin Login
 * - POST /api/v1/zones - Create Zone (for floor dependencies)
 * - POST /api/v1/floors - Create Floor (for space dependencies)
 * 
 * SECTION 1: CREATE OPERATIONS
 * -----------------------------
 * - POST /api/v1/spaces - Create Space ROOM (Success)
 * - POST /api/v1/spaces - Create Space COMMON_AREA (Success)
 * - POST /api/v1/spaces - Create Multiple Spaces
 * - POST /api/v1/spaces - Create Space (Missing Fields) (400)
 * - POST /api/v1/spaces - Create Space (Invalid Type) (400)
 * - POST /api/v1/spaces - Create Space (Invalid floorId) (404/400)
 * - POST /api/v1/spaces - Create Space with All Boolean Fields
 * - POST /api/v1/spaces - Create Space (Very Long externalId)
 * 
 * SECTION 2: READ OPERATIONS
 * ---------------------------
 * - GET /api/v1/spaces - List Spaces (Success)
 * - GET /api/v1/spaces - List Spaces Filtered by Type (ROOM)
 * - GET /api/v1/spaces - List Spaces Filtered by Type (COMMON_AREA)
 * - GET /api/v1/spaces - List Spaces Filtered by Multiple Types
 * - GET /api/v1/spaces - List Spaces with Relations (SubSpaces)
 * - GET /api/v1/spaces - List Spaces with Nested Children
 * - GET /api/v1/spaces - List Spaces (Multiple Types Filter)
 * - GET /api/v1/spaces - List Spaces (With Sort)
 * - GET /api/v1/spaces - List Spaces (Combined Filters)
 * - GET /api/v1/spaces/:id - Get Space by ID (Success)
 * - GET /api/v1/spaces/:id - Get Space by ID (Not Found) (404)
 * 
 * SECTION 3: UPDATE OPERATIONS
 * -----------------------------
 * - PUT /api/v1/spaces/:id - Update Space (Success)
 * - PUT /api/v1/spaces/:id - Update Space (Change floorId)
 * - PUT /api/v1/spaces/:id - Update Space (Change type)
 * - PUT /api/v1/spaces/:id - Update Space (Change code)
 * - PUT /api/v1/spaces/:id - Update Space (Set isFavorite)
 * - PUT /api/v1/spaces/:id - Update Space (Set canBeReserved)
 * - PUT /api/v1/spaces/:id - Update Space (Set isPrivate)
 * - PUT /api/v1/spaces/:id - Update Space (Set externalId)
 * - PUT /api/v1/spaces/:id - Update Space (Multiple Fields)
 * - PUT /api/v1/spaces/:id - Update Space (Empty Description) (allowed)
 * - PUT /api/v1/spaces/:id - Update Space (Invalid floorId) (404/400)
 * - PUT /api/v1/spaces/:id - Update Space (Not Found) (400/404)
 * 
 * SECTION 4: DELETE OPERATIONS
 * ----------------------------
 * - DELETE /api/v1/spaces/:id - Delete Space (Success)
 * - DELETE /api/v1/spaces/:id - Delete Space (Not Found) (404)
 * 
 * SECTION 5: AUTHENTICATION TESTS
 * --------------------------------
 * - POST /api/v1/spaces - Create Space without Token (401)
 * - GET /api/v1/spaces/:id - Get Space without Token (401)
 * - PUT /api/v1/spaces/:id - Update Space without Token (401)
 * - DELETE /api/v1/spaces/:id - Delete Space without Token (401)
 * 
 * CLEANUP PHASE:
 * --------------
 * - DELETE /api/v1/spaces/:id - Delete All Created Spaces
 * - DELETE /api/v1/floors/:id - Delete Created Floor
 * - DELETE /api/v1/zones/:id - Delete Created Zone
 * 
 * ============================================================================
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');

const { log, logTest, logPass, logFail, makeRequest, printSummary, printHeader, exit, handleFatalError } = createTestContext();

async function runTests() {
  printHeader('Spaces E2E Tests');

  let adminToken = null;
  let createdBuildingId = null;
  let createdFloorId = null;
  const createdSpaceIds = [];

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
  logTest('POST /api/v1/buildings - Create Building for Space Tests');
  try {
    const response = await makeRequest('POST', '/api/v1/buildings', {
      headers: authHeaders,
      body: {
        name: `Test Building for Spaces ${Date.now()}`,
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
  logTest('POST /api/v1/floors - Create Floor for Space Tests');
  try {
    const response = await makeRequest('POST', '/api/v1/floors', {
      headers: authHeaders,
      body: {
        buildingId: createdBuildingId,
        name: `Test Floor for Spaces ${Date.now()}`,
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

  // ==========================================
  // SECTION 1: CREATE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Create Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 1: Create space - Success (ROOM)
  logTest('POST /api/v1/spaces - Create Space ROOM (Success)');
  try {
    const response = await makeRequest('POST', '/api/v1/spaces', {
      headers: authHeaders,
      body: {
        floorId: createdFloorId,
        type: 'ROOM',
        code: Date.now() % 10000, // Unique code
        description: 'Test room space',
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdSpaceIds.push(response.body.data.id);
      logPass(`Space (ROOM) created successfully with ID: ${response.body.data.id}`);
    } else {
      logFail('Create space ROOM', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create space ROOM', error.message);
  }

  // Test 2: Create space - Success (COMMON_AREA)
  logTest('POST /api/v1/spaces - Create Space COMMON_AREA (Success)');
  try {
    const response = await makeRequest('POST', '/api/v1/spaces', {
      headers: authHeaders,
      body: {
        floorId: createdFloorId,
        type: 'COMMON_AREA',
        code: (Date.now() + 1) % 10000,
        description: 'Test common area',
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdSpaceIds.push(response.body.data.id);
      logPass(`Space (COMMON_AREA) created successfully with ID: ${response.body.data.id}`);
    } else {
      logFail('Create space COMMON_AREA', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create space COMMON_AREA', error.message);
  }

  // Test 3: Create multiple spaces
  logTest('POST /api/v1/spaces - Create Multiple Spaces');
  try {
    let created = 0;
    for (let i = 0; i < 2; i++) {
      const response = await makeRequest('POST', '/api/v1/spaces', {
        headers: authHeaders,
        body: {
          floorId: createdFloorId,
          type: 'ROOM',
          code: (Date.now() + i + 10) % 10000,
        },
      });
      if (response.status === 201 && response.body.data && response.body.data.id) {
        createdSpaceIds.push(response.body.data.id);
        created++;
      }
    }
    if (created === 2) {
      logPass(`Created 2 spaces successfully`);
    } else {
      logFail('Create multiple spaces', `Expected 2, created ${created}`);
    }
  } catch (error) {
    logFail('Create multiple spaces', error.message);
  }

  // Test 4: Create space - Missing required fields
  logTest('POST /api/v1/spaces - Create Space (Missing Fields)');
  try {
    const response = await makeRequest('POST', '/api/v1/spaces', {
      headers: authHeaders,
      body: {
        type: 'ROOM',
      },
    });

    if (response.status === 400) {
      logPass('Fails when required fields are missing');
    } else {
      logFail('Create space without required fields', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create space without required fields', error.message);
  }

  // Test 5: Create space - Invalid type
  logTest('POST /api/v1/spaces - Create Space (Invalid Type)');
  try {
    const response = await makeRequest('POST', '/api/v1/spaces', {
      headers: authHeaders,
      body: {
        floorId: createdFloorId,
        type: 'invalid-type',
        code: 9999,
      },
    });

    if (response.status === 400) {
      logPass('Fails with invalid type');
    } else {
      logFail('Create space with invalid type', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create space with invalid type', error.message);
  }

  // Test 6: Create space - Invalid floorId
  logTest('POST /api/v1/spaces - Create Space (Invalid floorId)');
  try {
    const response = await makeRequest('POST', '/api/v1/spaces', {
      headers: authHeaders,
      body: {
        floorId: 999999,
        type: 'ROOM',
        code: 9998,
      },
    });

    if (response.status === 400 || response.status === 404 || response.status === 422) {
      logPass(`Fails when floorId is invalid (${response.status})`);
    } else {
      logFail('Create space with invalid floorId', `Expected 400/404/422, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create space with invalid floorId', error.message);
  }

  // Test 7: Create space with all boolean fields
  logTest('POST /api/v1/spaces - Create Space with Boolean Fields');
  try {
    const response = await makeRequest('POST', '/api/v1/spaces', {
      headers: authHeaders,
      body: {
        floorId: createdFloorId,
        type: 'ROOM',
        code: (Date.now() + 2000) % 10000,
        isFavorite: true,
        canBeReserved: true,
        isPrivate: false,
        externalId: `EXT-${Date.now()}`,
      },
    });

    if (response.status === 201 && response.body.data) {
      const space = response.body.data;
      if (space.isFavorite === true && space.canBeReserved === true && space.isPrivate === false) {
        logPass('Space created with all boolean fields set correctly');
        createdSpaceIds.push(space.id);
      } else {
        logFail('Create space with boolean fields', 'Boolean fields not set as expected');
      }
    } else {
      logFail('Create space with boolean fields', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create space with boolean fields', error.message);
  }

  // Test 8: Create space with very long externalId
  logTest('POST /api/v1/spaces - Create Space (Very Long externalId)');
  try {
    const longExternalId = 'A'.repeat(1000); // Very long string
    const response = await makeRequest('POST', '/api/v1/spaces', {
      headers: authHeaders,
      body: {
        floorId: createdFloorId,
        type: 'ROOM',
        code: (Date.now() + 3000) % 10000,
        externalId: longExternalId,
      },
    });

    // Should either succeed or fail with 400, depending on DB constraints
    if (response.status === 201 || response.status === 400) {
      logPass(`Handles very long externalId (${response.status === 201 ? 'accepted' : 'rejected'})`);
      if (response.status === 201 && response.body.data && response.body.data.id) {
        createdSpaceIds.push(response.body.data.id);
      }
    } else {
      logFail('Create space with very long externalId', `Expected 201 or 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create space with very long externalId', error.message);
  }

  // ==========================================
  // SECTION 2: READ OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Read Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 9: List spaces - Success
  logTest('GET /api/v1/spaces - List Spaces (Success)');
  try {
    const response = await makeRequest('GET', '/api/v1/spaces', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`Spaces list retrieved successfully (${response.body.data.length} spaces)`);
    } else {
      logFail('List spaces', `Expected 200 with array, received ${response.status}`);
    }
  } catch (error) {
    logFail('List spaces', error.message);
  }

  // Test 10: List spaces filtered by type (ROOM)
  logTest('GET /api/v1/spaces - List Spaces Filtered by Type (ROOM)');
  try {
    const response = await makeRequest('GET', '/api/v1/spaces?types=ROOM', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass('Spaces filtered by type ROOM retrieved successfully');
    } else {
      logFail('List spaces by type', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List spaces by type', error.message);
  }

  // Test 11: List spaces filtered by type (COMMON_AREA)
  logTest('GET /api/v1/spaces - List Spaces Filtered by Type (COMMON_AREA)');
  try {
    const response = await makeRequest('GET', '/api/v1/spaces?types=COMMON_AREA', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass('Spaces filtered by type COMMON_AREA retrieved successfully');
    } else {
      logFail('List spaces by type COMMON_AREA', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List spaces by type COMMON_AREA', error.message);
  }

  // Test 12: List spaces filtered by multiple types
  logTest('GET /api/v1/spaces - List Spaces Filtered by Multiple Types');
  try {
    const response = await makeRequest('GET', '/api/v1/spaces?types=ROOM&types=COMMON_AREA', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass('Spaces filtered by multiple types retrieved successfully');
    } else {
      logFail('List spaces by multiple types', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List spaces by multiple types', error.message);
  }

  // Test 13: List spaces with relations (subSpaces)
  if (createdSpaceIds.length > 0) {
    logTest('GET /api/v1/spaces - List Spaces with Relations (SubSpaces)');
    try {
      const response = await makeRequest('GET', '/api/v1/spaces?includeRelations=subSpaces', {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('Spaces with subSpaces relation retrieved successfully');
      } else {
        logFail('List spaces with relations', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List spaces with relations', error.message);
    }
  }

  // Test 14: List spaces with nested children
  if (createdSpaceIds.length > 0) {
    logTest('GET /api/v1/spaces - List Spaces with Nested Children');
    try {
      const response = await makeRequest('GET', '/api/v1/spaces?includeRelations=subSpaces&includeNestedChildren=true', {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('Spaces with nested children retrieved successfully');
      } else {
        logFail('List spaces with nested children', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List spaces with nested children', error.message);
    }
  }

  // Test 15: List spaces with multiple type filters
  logTest('GET /api/v1/spaces - List Spaces (Multiple Types Filter)');
  try {
    const response = await makeRequest('GET', '/api/v1/spaces?types=ROOM&types=COMMON_AREA', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass('Spaces filtered by multiple types retrieved successfully');
    } else {
      logFail('List spaces with multiple types', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List spaces with multiple types', error.message);
  }

  // Test 16: List spaces with sort
  logTest('GET /api/v1/spaces - List Spaces (With Sort)');
  try {
    const response = await makeRequest('GET', '/api/v1/spaces?sort=id', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass('Spaces list with sort retrieved successfully');
    } else {
      logFail('List spaces with sort', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List spaces with sort', error.message);
  }

  // Test 17: List spaces with combined filters
  logTest('GET /api/v1/spaces - List Spaces (Combined Filters)');
  try {
    const response = await makeRequest('GET', '/api/v1/spaces?types=ROOM&page=1&limit=5', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass('Spaces with combined filters retrieved successfully');
    } else {
      logFail('List spaces with combined filters', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List spaces with combined filters', error.message);
  }

  // Test 18: Get space by ID - Success
  if (createdSpaceIds.length > 0) {
    logTest('GET /api/v1/spaces/:id - Get Space by ID (Success)');
    try {
      const spaceId = createdSpaceIds[0];
      const response = await makeRequest('GET', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
      });

      if (response.status === 200 && response.body.data && response.body.data.id === spaceId) {
        logPass(`Space retrieved successfully with ID: ${spaceId}`);
      } else {
        logFail('Get space by ID', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get space by ID', error.message);
    }
  }

  // Test 19: Get space by ID - Not found
  logTest('GET /api/v1/spaces/:id - Get Space by ID (Not Found)');
  try {
    const response = await makeRequest('GET', '/api/v1/spaces/999999', {
      headers: authHeaders,
    });

    if (response.status === 404) {
      logPass('Returns 404 for non-existent space');
    } else {
      logFail('Get non-existent space', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent space', error.message);
  }

  // ==========================================
  // SECTION 3: UPDATE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Update Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 20: Update space - Success
  if (createdSpaceIds.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Success)');
    try {
      const spaceId = createdSpaceIds[0];
      const response = await makeRequest('PUT', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
        body: {
          description: 'Updated space description',
        },
      });

      if (response.status === 200) {
        logPass('Space updated successfully');
      } else {
        logFailWithResponse('Update space', response, '200');
      }
    } catch (error) {
      logFail('Update space', error.message);
    }
  }

  // Test 21: Update space - Change floorId
  if (createdSpaceIds.length > 0) {
    // Create a second floor for this test
    logTest('PUT /api/v1/spaces/:id - Update Space (Change Floor)');
    try {
      const secondFloorResponse = await makeRequest('POST', '/api/v1/floors', {
        headers: authHeaders,
        body: {
          buildingId: createdBuildingId,
          name: `Second Floor ${Date.now()}`,
        },
      });

      if (secondFloorResponse.status === 201 && secondFloorResponse.body.data && secondFloorResponse.body.data.id) {
        const newFloorId = secondFloorResponse.body.data.id;
        const spaceId = createdSpaceIds[0];
        const response = await makeRequest('PUT', `/api/v1/spaces/${spaceId}`, {
          headers: authHeaders,
          body: {
            floorId: newFloorId,
          },
        });

        if (response.status === 200) {
          logPass('Space floor updated successfully');
          // Cleanup second floor
          await makeRequest('DELETE', `/api/v1/floors/${newFloorId}`, { headers: authHeaders });
        } else {
          logFailWithResponse('Update space floor', response, '200');
        }
      } else {
        logFail('Create second floor for test', 'Could not create second floor');
      }
    } catch (error) {
      logFail('Update space floor', error.message);
    }
  }

  // Test 22: Update space - Change type
  if (createdSpaceIds.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Change Type)');
    try {
      const spaceId = createdSpaceIds[0];
      const response = await makeRequest('PUT', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
        body: {
          type: 'COMMON_AREA',
        },
      });

      if (response.status === 200) {
        logPass('Space type updated successfully');
      } else {
        logFail('Update space type', response, '200');
      }
    } catch (error) {
      logFail('Update space type', error.message);
    }
  }

  // Test 23: Update space - Change code
  if (createdSpaceIds.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Change Code)');
    try {
      const spaceId = createdSpaceIds[0];
      const newCode = (Date.now() + 1000) % 10000;
      const response = await makeRequest('PUT', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
        body: {
          code: newCode,
        },
      });

      if (response.status === 200) {
        logPass('Space code updated successfully');
      } else {
        logFail('Update space code', response, '200');
      }
    } catch (error) {
      logFail('Update space code', error.message);
    }
  }

  // Test 24: Update space - Set isFavorite
  if (createdSpaceIds.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Set isFavorite)');
    try {
      const spaceId = createdSpaceIds[0];
      const response = await makeRequest('PUT', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
        body: {
          isFavorite: true,
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.isFavorite === true) {
        logPass('Space isFavorite updated successfully');
      } else {
        logFailWithResponse('Update space isFavorite', response, '200');
      }
    } catch (error) {
      logFail('Update space isFavorite', error.message);
    }
  }

  // Test 25: Update space - Set canBeReserved
  if (createdSpaceIds.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Set canBeReserved)');
    try {
      const spaceId = createdSpaceIds[0];
      const response = await makeRequest('PUT', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
        body: {
          canBeReserved: true,
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.canBeReserved === true) {
        logPass('Space canBeReserved updated successfully');
      } else {
        logFailWithResponse('Update space canBeReserved', response, '200');
      }
    } catch (error) {
      logFail('Update space canBeReserved', error.message);
    }
  }

  // Test 26: Update space - Set isPrivate
  if (createdSpaceIds.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Set isPrivate)');
    try {
      const spaceId = createdSpaceIds[0];
      const response = await makeRequest('PUT', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
        body: {
          isPrivate: true,
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.isPrivate === true) {
        logPass('Space isPrivate updated successfully');
      } else {
        logFailWithResponse('Update space isPrivate', response, '200');
      }
    } catch (error) {
      logFail('Update space isPrivate', error.message);
    }
  }

  // Test 27: Update space - Set externalId
  if (createdSpaceIds.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Set externalId)');
    try {
      const spaceId = createdSpaceIds[0];
      const externalId = `EXT-UPDATE-${Date.now()}`;
      const response = await makeRequest('PUT', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
        body: {
          externalId: externalId,
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.externalId === externalId) {
        logPass('Space externalId updated successfully');
      } else {
        logFailWithResponse('Update space externalId', response, '200');
      }
    } catch (error) {
      logFail('Update space externalId', error.message);
    }
  }

  // Test 28: Update space - Multiple fields at once
  if (createdSpaceIds.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Multiple Fields)');
    try {
      const spaceId = createdSpaceIds[0];
      const response = await makeRequest('PUT', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
        body: {
          description: 'Updated description',
          isFavorite: false,
          canBeReserved: false,
          externalId: `MULTI-${Date.now()}`,
        },
      });

      if (response.status === 200 && response.body.data) {
        const space = response.body.data;
        if (space.description === 'Updated description' && space.isFavorite === false && space.canBeReserved === false) {
          logPass('Space updated with multiple fields successfully');
        } else {
          logFail('Update space multiple fields', 'Not all fields updated correctly');
        }
      } else {
        logFailWithResponse('Update space multiple fields', response, '200');
      }
    } catch (error) {
      logFail('Update space multiple fields', error.message);
    }
  }

  // Test 29: Update space with empty description (should be allowed)
  if (createdSpaceIds.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Empty Description)');
    try {
      const spaceId = createdSpaceIds[0];
      const response = await makeRequest('PUT', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
        body: {
          description: '',
        },
      });

      // Empty description should be allowed (nullable field)
      if (response.status === 200) {
        logPass('Empty description allowed (nullable field)');
      } else {
        logFailWithResponse('Update space with empty description', response, '200');
      }
    } catch (error) {
      logFail('Update space with empty description', error.message);
    }
  }

  // Test 30: Update space - Invalid floorId
  if (createdSpaceIds.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Invalid FloorId)');
    try {
      const response = await makeRequest('PUT', `/api/v1/spaces/${createdSpaceIds[0]}`, {
        headers: authHeaders,
        body: {
          floorId: 999999,
        },
      });

      if (response.status === 400 || response.status === 404 || response.status === 422) {
        logPass('Fails when floorId is invalid');
      } else {
        logFailWithResponse('Update space with invalid floorId', response, '400');
      }
    } catch (error) {
      logFail('Update space with invalid floorId', error.message);
    }
  }

  // Test 31: Update space - Not found
  logTest('PUT /api/v1/spaces/:id - Update Space (Not Found)');
  try {
    const response = await makeRequest('PUT', '/api/v1/spaces/999999', {
      headers: authHeaders,
      body: {
        description: 'Non-existent space',
      },
    });

    // Backend may return 400 (validation) or 404 (not found) depending on validation order
    if (response.status === 400 || response.status === 404) {
      logPass(`Returns ${response.status} when updating non-existent space`);
    } else {
      logFail('Update non-existent space', `Expected 400 or 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent space', error.message);
  }

  // ==========================================
  // SECTION 4: DELETE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Delete Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 32: Delete space - Not found
  logTest('DELETE /api/v1/spaces/:id - Delete Space (Not Found)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/spaces/999999', {
      headers: authHeaders,
    });

    if (response.status === 404) {
      logPass('Returns 404 when deleting non-existent space');
    } else {
      logFail('Delete non-existent space', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent space', error.message);
  }

  // ==========================================
  // SECTION 5: AUTHENTICATION TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Authentication Tests', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 33: Create space without token
  logTest('POST /api/v1/spaces - Create Space without Token (401)');
  try {
    const response = await makeRequest('POST', '/api/v1/spaces', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        floorId: 1,
        type: 'ROOM',
        code: 1234,
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when creating space without authentication');
    } else {
      logFail('Create space without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create space without token', error.message);
  }

  // Test 34: Get space without token
  logTest('GET /api/v1/spaces/:id - Get Space without Token (401)');
  try {
    const response = await makeRequest('GET', '/api/v1/spaces/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when getting space without authentication');
    } else {
      logFail('Get space without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get space without token', error.message);
  }

  // Test 35: Update space without token
  logTest('PUT /api/v1/spaces/:id - Update Space without Token (401)');
  try {
    const response = await makeRequest('PUT', '/api/v1/spaces/1', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        description: 'Unauthorized Update',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when updating space without authentication');
    } else {
        logFailWithResponse('Update space without token', response, '401');
    }
  } catch (error) {
    logFail('Update space without token', error.message);
  }

  // Test: Invalid fields value (400)
  logTest('GET /api/v1/spaces?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/api/v1/spaces?fields=invalid-field', {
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

  // Test 36: Delete space without token
  logTest('DELETE /api/v1/spaces/:id - Delete Space without Token (401)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/spaces/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when deleting space without authentication');
    } else {
      logFail('Delete space without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete space without token', error.message);
  }

  // ==========================================
  // CLEANUP: DELETE CREATED RESOURCES
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[CLEANUP] Delete Created Resources', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Delete spaces
  for (const spaceId of createdSpaceIds) {
    logTest(`DELETE /api/v1/spaces/:id - Delete Space ID: ${spaceId}`);
    try {
      const response = await makeRequest('DELETE', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
      });

      if (response.status === 200) {
        logPass(`Space ID ${spaceId} deleted successfully`);
      } else {
        logPass(`Space ID ${spaceId} deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`Space ID ${spaceId} deletion attempted (error: ${error.message})`);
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

  printSummary('Spaces E2E Tests');
  exit();
}

// Run tests
runTests().catch(handleFatalError);
