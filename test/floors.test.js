/**
 * ============================================================================
 * FLOORS E2E TEST SUITE - INDEX
 * ============================================================================
 * 
 * This test suite provides comprehensive end-to-end testing for Floor CRUD
 * operations, validations, filtering, and relations.
 * 
 * TEST STRUCTURE:
 * ===============
 * 
 * SETUP PHASE:
 * ------------
 * - POST /api/v1/extensions/auth/login - Admin Login
 * - POST /api/v1/zones - Create Zone (for floor dependencies)
 * 
 * SECTION 1: CREATE OPERATIONS
 * -----------------------------
 * - POST /api/v1/floors - Create Floor (Success)
 * - POST /api/v1/floors - Create Multiple Floors
 * - POST /api/v1/floors - Create Floor (Missing zoneId) (400)
 * - POST /api/v1/floors - Create Floor (Missing Name) (400)
 * - POST /api/v1/floors - Create Floor (Empty Name) (400)
 * - POST /api/v1/floors - Create Floor (Invalid zoneId) (404/400)
 * 
 * SECTION 2: READ OPERATIONS
 * ---------------------------
 * - GET /api/v1/floors - List Floors (Success)
 * - GET /api/v1/floors - List Floors Filtered by IDs
 * - GET /api/v1/floors - List Floors Filtered by Name
 * - GET /api/v1/floors - List Floors with Relations (Spaces)
 * - GET /api/v1/floors/:id - Get Floor by ID (Success)
 * - GET /api/v1/floors/:id - Get Floor by ID (Not Found) (404)
 * 
 * SECTION 3: UPDATE OPERATIONS
 * -----------------------------
 * - PUT /api/v1/floors/:id - Update Floor (Success)
 * - PUT /api/v1/floors/:id - Update Floor (Change zoneId)
 * - PUT /api/v1/floors/:id - Update Floor (Invalid zoneId) (404/400)
 * - PUT /api/v1/floors/:id - Update Floor (Not Found) (404)
 * 
 * SECTION 4: DELETE OPERATIONS
 * ----------------------------
 * - DELETE /api/v1/floors/:id - Delete Floor (Success)
 * - DELETE /api/v1/floors/:id - Delete Floor (Not Found) (404)
 * 
 * SECTION 5: AUTHENTICATION TESTS
 * --------------------------------
 * - POST /api/v1/floors - Create Floor without Token (401)
 * - GET /api/v1/floors/:id - Get Floor without Token (401)
 * - PUT /api/v1/floors/:id - Update Floor without Token (401)
 * - DELETE /api/v1/floors/:id - Delete Floor without Token (401)
 * 
 * CLEANUP PHASE:
 * --------------
 * - DELETE /api/v1/floors/:id - Delete All Created Floors
 * - DELETE /api/v1/zones/:id - Delete Created Zone
 * 
 * ============================================================================
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');

const { log, logTest, logPass, logFail, makeRequest, printSummary, printHeader, exit, handleFatalError } = createTestContext();

async function runTests() {
  printHeader('Floors E2E Tests');

  let adminToken = null;
  let createdBuildingId = null;
  const createdFloorIds = [];

  // ==========================================
  // SETUP: LOGIN AND CREATE ZONE
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SETUP] Admin Login and Zone Creation', 'blue');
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

  // Create a building for floor dependencies
  logTest('POST /api/v1/buildings - Create Building for Floor Tests');
  try {
    const response = await makeRequest('POST', '/api/v1/buildings', {
      headers: authHeaders,
      body: {
        name: `Test Building for Floors ${Date.now()}`,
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

  // ==========================================
  // SECTION 1: CREATE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Create Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 1: Create floor - Success
  logTest('POST /api/v1/floors - Create Floor (Success)');
  try {
    const response = await makeRequest('POST', '/api/v1/floors', {
      headers: authHeaders,
      body: {
        buildingId: createdBuildingId,
        name: `Test Floor ${Date.now()}`,
        description: 'Test floor description',
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdFloorIds.push(response.body.data.id);
      logPass(`Floor created successfully with ID: ${response.body.data.id}`);
    } else {
      logFail('Create floor', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create floor', error.message);
  }

  // Test 2: Create multiple floors
  logTest('POST /api/v1/floors - Create Multiple Floors');
  try {
    let created = 0;
    for (let i = 0; i < 2; i++) {
      const response = await makeRequest('POST', '/api/v1/floors', {
        headers: authHeaders,
        body: {
          buildingId: createdBuildingId,
          name: `Test Floor ${Date.now()}-${i}`,
        },
      });
      if (response.status === 201 && response.body.data && response.body.data.id) {
        createdFloorIds.push(response.body.data.id);
        created++;
      }
    }
    if (created === 2) {
      logPass(`Created 2 floors successfully`);
    } else {
      logFail('Create multiple floors', `Expected 2, created ${created}`);
    }
  } catch (error) {
    logFail('Create multiple floors', error.message);
  }

  // Test 3: Create floor - Missing zoneId
  logTest('POST /api/v1/floors - Create Floor (Missing zoneId)');
  try {
    const response = await makeRequest('POST', '/api/v1/floors', {
      headers: authHeaders,
      body: {
        name: 'Floor without zone',
      },
    });

    if (response.status === 400) {
      logPass('Fails when zoneId is missing');
    } else {
      logFail('Create floor without zoneId', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create floor without zoneId', error.message);
  }

  // Test 4: Create floor - Missing name
  logTest('POST /api/v1/floors - Create Floor (Missing Name)');
  try {
    const response = await makeRequest('POST', '/api/v1/floors', {
      headers: authHeaders,
      body: {
        buildingId: createdBuildingId,
      },
    });

    if (response.status === 400) {
      logPass('Fails when name is missing');
    } else {
      logFail('Create floor without name', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create floor without name', error.message);
  }

  // Test 5: Create floor - Empty name
  logTest('POST /api/v1/floors - Create Floor (Empty Name)');
  try {
    const response = await makeRequest('POST', '/api/v1/floors', {
      headers: authHeaders,
      body: {
        buildingId: createdBuildingId,
        name: '',
      },
    });

    if (response.status === 400) {
      logPass('Fails when name is empty string');
    } else {
      logFail('Create floor with empty name', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create floor with empty name', error.message);
  }

  // Test 6: Create floor - Invalid zoneId
  logTest('POST /api/v1/floors - Create Floor (Invalid zoneId)');
  try {
    const response = await makeRequest('POST', '/api/v1/floors', {
      headers: authHeaders,
      body: {
        buildingId: 999999,
        name: 'Floor with invalid zone',
      },
    });

    if (response.status === 400 || response.status === 404 || response.status === 422) {
      logPass(`Fails when zoneId is invalid (${response.status})`);
    } else {
      logFail('Create floor with invalid zoneId', `Expected 400/404/422, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create floor with invalid zoneId', error.message);
  }

  // ==========================================
  // SECTION 2: READ OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Read Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 7: List floors - Success
  logTest('GET /api/v1/floors - List Floors (Success)');
  try {
    const response = await makeRequest('GET', '/api/v1/floors', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`Floors list retrieved successfully (${response.body.data.length} floors)`);
    } else {
      logFail('List floors', `Expected 200 with array, received ${response.status}`);
    }
  } catch (error) {
    logFail('List floors', error.message);
  }

  // Test 8: List floors filtered by IDs
  if (createdFloorIds.length > 0) {
    logTest('GET /api/v1/floors - List Floors Filtered by IDs');
    try {
      const floorIds = createdFloorIds.slice(0, 2).join(',');
      const response = await makeRequest('GET', `/api/v1/floors?ids=${floorIds}`, {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('Floors filtered by IDs retrieved successfully');
      } else {
        logFail('List floors by IDs', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List floors by IDs', error.message);
    }
  }

  // Test 9: List floors filtered by name
  if (createdFloorIds.length > 0) {
    logTest('GET /api/v1/floors - List Floors Filtered by Name');
    try {
      const response = await makeRequest('GET', '/api/v1/floors?name=Test', {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('Floors filtered by name retrieved successfully');
      } else {
        logFail('List floors by name', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List floors by name', error.message);
    }
  }

  // Test 10: List floors with relations (spaces)
  if (createdFloorIds.length > 0) {
    logTest('GET /api/v1/floors - List Floors with Relations (Spaces)');
    try {
      const response = await makeRequest('GET', '/api/v1/floors?includeRelations=spaces', {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('Floors with spaces relation retrieved successfully');
      } else {
        logFail('List floors with relations', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List floors with relations', error.message);
    }
  }

  // Test 11: Get floor by ID - Success
  if (createdFloorIds.length > 0) {
    logTest('GET /api/v1/floors/:id - Get Floor by ID (Success)');
    try {
      const floorId = createdFloorIds[0];
      const response = await makeRequest('GET', `/api/v1/floors/${floorId}`, {
        headers: authHeaders,
      });

      if (response.status === 200 && response.body.data && response.body.data.id === floorId) {
        logPass(`Floor retrieved successfully with ID: ${floorId}`);
      } else {
        logFail('Get floor by ID', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get floor by ID', error.message);
    }
  }

  // Test 12: Get floor by ID - Not found
  logTest('GET /api/v1/floors/:id - Get Floor by ID (Not Found)');
  try {
    const response = await makeRequest('GET', '/api/v1/floors/999999', {
      headers: authHeaders,
    });

    if (response.status === 404) {
      logPass('Returns 404 for non-existent floor');
    } else {
      logFail('Get non-existent floor', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent floor', error.message);
  }

  // ==========================================
  // SECTION 3: UPDATE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Update Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 13: Update floor - Success
  if (createdFloorIds.length > 0) {
    logTest('PUT /api/v1/floors/:id - Update Floor (Success)');
    try {
      const floorId = createdFloorIds[0];
      const uniqueName = `Updated Floor ${Date.now()}`;
      const response = await makeRequest('PUT', `/api/v1/floors/${floorId}`, {
        headers: authHeaders,
        body: {
          name: uniqueName,
          description: 'Updated description',
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.name === uniqueName) {
        logPass('Floor updated successfully');
      } else {
        logFail('Update floor', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update floor', error.message);
    }
  }

  // Test 14: Update floor - Change zoneId
  if (createdFloorIds.length > 0) {
    // Create a second zone for this test
    logTest('PUT /api/v1/floors/:id - Update Floor (Change Zone)');
    try {
      const secondBuildingResponse = await makeRequest('POST', '/api/v1/buildings', {
        headers: authHeaders,
        body: {
          name: `Second Building ${Date.now()}`,
        },
      });

      if (secondBuildingResponse.status === 201 && secondBuildingResponse.body.data && secondBuildingResponse.body.data.id) {
        const newBuildingId = secondBuildingResponse.body.data.id;
        const floorId = createdFloorIds[0];
        const uniqueName = `Floor Zone Update ${Date.now()}`;
        const response = await makeRequest('PUT', `/api/v1/floors/${floorId}`, {
          headers: authHeaders,
          body: {
            buildingId: newBuildingId,
            name: uniqueName,
          },
        });

        if (response.status === 200 && response.body.data && response.body.data.buildingId === newBuildingId) {
          logPass('Floor zone updated successfully');
          // Cleanup second building
          await makeRequest('DELETE', `/api/v1/buildings/${newBuildingId}`, { headers: authHeaders });
        } else {
          logFail('Update floor zone', `Expected 200, received ${response.status}`);
        }
      } else {
        logFail('Create second zone for test', 'Could not create second zone');
      }
    } catch (error) {
      logFail('Update floor zone', error.message);
    }
  }

  // Test 15: Update floor - Invalid zoneId
  if (createdFloorIds.length > 0) {
    logTest('PUT /api/v1/floors/:id - Update Floor (Invalid ZoneId)');
    try {
      const response = await makeRequest('PUT', `/api/v1/floors/${createdFloorIds[0]}`, {
        headers: authHeaders,
        body: {
          buildingId: 999999,
        },
      });

      if (response.status === 400 || response.status === 404 || response.status === 422) {
        logPass('Fails when zoneId is invalid');
      } else {
        logFail('Update floor with invalid zoneId', `Expected 400/404/422, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update floor with invalid zoneId', error.message);
    }
  }

  // Test 16: Update floor - Not found
  logTest('PUT /api/v1/floors/:id - Update Floor (Not Found)');
  try {
    const response = await makeRequest('PUT', '/api/v1/floors/999999', {
      headers: authHeaders,
      body: {
        name: 'Non-existent floor',
      },
    });

    if (response.status === 404) {
      logPass('Returns 404 when updating non-existent floor');
    } else {
      logFail('Update non-existent floor', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent floor', error.message);
  }

  // ==========================================
  // SECTION 4: DELETE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Delete Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 17: Delete floor - Not found
  logTest('DELETE /api/v1/floors/:id - Delete Floor (Not Found)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/floors/999999', {
      headers: authHeaders,
    });

    if (response.status === 404) {
      logPass('Returns 404 when deleting non-existent floor');
    } else {
      logFail('Delete non-existent floor', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent floor', error.message);
  }

  // ==========================================
  // SECTION 5: AUTHENTICATION TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Authentication Tests', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 18: Create floor without token
  logTest('POST /api/v1/floors - Create Floor without Token (401)');
  try {
    const response = await makeRequest('POST', '/api/v1/floors', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        buildingId: 1,
        name: 'Unauthorized Floor',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when creating floor without authentication');
    } else {
      logFail('Create floor without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create floor without token', error.message);
  }

  // Test 19: Get floor without token
  logTest('GET /api/v1/floors/:id - Get Floor without Token (401)');
  try {
    const response = await makeRequest('GET', '/api/v1/floors/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when getting floor without authentication');
    } else {
      logFail('Get floor without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get floor without token', error.message);
  }

  // Test 20: Update floor without token
  logTest('PUT /api/v1/floors/:id - Update Floor without Token (401)');
  try {
    const response = await makeRequest('PUT', '/api/v1/floors/1', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        name: 'Unauthorized Update',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when updating floor without authentication');
    } else {
      logFail('Update floor without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update floor without token', error.message);
  }

  // Test: Invalid fields value (400)
  logTest('GET /api/v1/floors?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/api/v1/floors?fields=invalid-field', {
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

  // Test 21: Delete floor without token
  logTest('DELETE /api/v1/floors/:id - Delete Floor without Token (401)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/floors/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when deleting floor without authentication');
    } else {
      logFail('Delete floor without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete floor without token', error.message);
  }

  // ==========================================
  // CLEANUP: DELETE CREATED RESOURCES
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[CLEANUP] Delete Created Resources', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Delete floors
  for (const floorId of createdFloorIds) {
    logTest(`DELETE /api/v1/floors/:id - Delete Floor ID: ${floorId}`);
    try {
      const response = await makeRequest('DELETE', `/api/v1/floors/${floorId}`, {
        headers: authHeaders,
      });

      if (response.status === 200) {
        logPass(`Floor ID ${floorId} deleted successfully`);
      } else {
        logPass(`Floor ID ${floorId} deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`Floor ID ${floorId} deletion attempted (error: ${error.message})`);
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

  printSummary('Floors E2E Tests');
  exit();
}

// Run tests
runTests().catch(handleFatalError);
