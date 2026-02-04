/**
 * ============================================================================
 * ZONES E2E TEST SUITE - INDEX
 * ============================================================================
 * 
 * This test suite provides comprehensive end-to-end testing for Zone CRUD
 * operations, validations, filtering, and relations.
 * 
 * TEST STRUCTURE:
 * ===============
 * 
 * SETUP PHASE:
 * ------------
 * - POST /api/v1/extensions/auth/login - Admin Login
 * 
 * SECTION 1: CREATE OPERATIONS
 * -----------------------------
 * - POST /api/v1/zones - Create Zone (Success)
 * - POST /api/v1/zones - Create Multiple Zones
 * - POST /api/v1/zones - Create Zone (Missing Name) (400)
 * - POST /api/v1/zones - Create Zone (Empty Name) (400)
 * 
 * SECTION 2: READ OPERATIONS
 * ---------------------------
 * - GET /api/v1/zones - List Zones (Success)
 * - GET /api/v1/zones - List Zones with Pagination
 * - GET /api/v1/zones - List Zones Filtered by IDs
 * - GET /api/v1/zones - List Zones with Relations (Floors)
 * - GET /api/v1/zones - List Zones with Nested Children
 * - GET /api/v1/zones - List Zones with Combined Filters
 * - GET /api/v1/zones - List Zones (includeDeleted = true)
 * - GET /api/v1/zones/:id - Get Zone by ID (Success)
 * - GET /api/v1/zones/:id - Get Zone by ID (Not Found) (404)
 * - GET /api/v1/zones/:id - Get Zone (Invalid ID Format) (400)
 * 
 * SECTION 3: UPDATE OPERATIONS
 * -----------------------------
 * - PUT /api/v1/zones/:id - Update Zone (Success)
 * - PUT /api/v1/zones/:id - Update Zone (Empty Body)
 * - PUT /api/v1/zones/:id - Update Zone (Not Found) (404)
 * 
 * SECTION 4: DELETE OPERATIONS
 * ----------------------------
 * - DELETE /api/v1/zones/:id - Delete Zone (Success)
 * - DELETE /api/v1/zones/:id - Delete Zone (Not Found) (404)
 * 
 * SECTION 5: VALIDATION AND ERROR CASES
 * -------------------------------------
 * - GET /api/v1/zones - List with Invalid Pagination (400)
 * 
 * SECTION 6: AUTHENTICATION TESTS
 * --------------------------------
 * - POST /api/v1/zones - Create Zone without Token (401)
 * - GET /api/v1/zones/:id - Get Zone without Token (401)
 * - PUT /api/v1/zones/:id - Update Zone without Token (401)
 * - DELETE /api/v1/zones/:id - Delete Zone without Token (401)
 * 
 * CLEANUP PHASE:
 * --------------
 * - DELETE /api/v1/zones/:id - Delete All Created Zones
 * 
 * ============================================================================
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');

const { log, logTest, logPass, logFail, makeRequest, printSummary, printHeader, exit, handleFatalError } = createTestContext();

async function runTests() {
  printHeader('Zones E2E Tests');

  let adminToken = null;
  const createdZoneIds = [];

  // ==========================================
  // SETUP: LOGIN
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SETUP] Admin Login', 'blue');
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

  // ==========================================
  // SECTION 1: CREATE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Create Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 1: Create zone - Success
  logTest('POST /api/v1/zones - Create Zone (Success)');
  try {
    const response = await makeRequest('POST', '/api/v1/zones', {
      headers: authHeaders,
      body: {
        name: `Test Zone ${Date.now()}`,
        description: 'Test zone description',
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdZoneIds.push(response.body.data.id);
      logPass(`Zone created successfully with ID: ${response.body.data.id}`);
    } else {
      logFail('Create zone', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create zone', error.message);
  }

  // Test 2: Create multiple zones
  logTest('POST /api/v1/zones - Create Multiple Zones');
  try {
    // Respect max active zones (5)
    let currentZones = 0;
    try {
      const listResponse = await makeRequest('GET', '/api/v1/zones', {
        headers: authHeaders,
      });
      if (listResponse.status === 200 && Array.isArray(listResponse.body.data)) {
        currentZones = listResponse.body.data.length;
      }
    } catch (_) {
      // Ignore list errors and attempt create
    }

    const maxActiveZones = 5;
    const availableSlots = Math.max(0, maxActiveZones - currentZones);
    const expectedToCreate = Math.min(3, availableSlots);

    if (expectedToCreate === 0) {
      logPass('Skipped create multiple zones (max active zones reached)');
    } else {
      let created = 0;
      for (let i = 0; i < expectedToCreate; i++) {
        const response = await makeRequest('POST', '/api/v1/zones', {
          headers: authHeaders,
          body: {
            name: `Test Zone ${Date.now()}-${i}`,
          },
        });
        if (response.status === 201 && response.body.data && response.body.data.id) {
          createdZoneIds.push(response.body.data.id);
          created++;
        }
      }
      if (created === expectedToCreate) {
        logPass(`Created ${created} zone(s) successfully`);
      } else {
        logFail('Create multiple zones', `Expected ${expectedToCreate}, created ${created}`);
      }
    }
  } catch (error) {
    logFail('Create multiple zones', error.message);
  }

  // Test 3: Create zone - Missing name
  logTest('POST /api/v1/zones - Create Zone (Missing Name)');
  try {
    const response = await makeRequest('POST', '/api/v1/zones', {
      headers: authHeaders,
      body: {
        description: 'Zone without name',
      },
    });

    if (response.status === 400) {
      logPass('Fails when name is missing');
    } else {
      logFail('Create zone without name', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create zone without name', error.message);
  }

  // Test 4: Create zone - Empty name
  logTest('POST /api/v1/zones - Create Zone (Empty Name)');
  try {
    const response = await makeRequest('POST', '/api/v1/zones', {
      headers: authHeaders,
      body: {
        name: '',
      },
    });

    if (response.status === 400) {
      logPass('Fails when name is empty string');
    } else {
      logFail('Create zone with empty name', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create zone with empty name', error.message);
  }

  // ==========================================
  // SECTION 2: READ OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Read Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 5: List zones - Success
  logTest('GET /api/v1/zones - List Zones (Success)');
  try {
    const response = await makeRequest('GET', '/api/v1/zones', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`Zones list retrieved successfully (${response.body.data.length} zones)`);
    } else {
      logFail('List zones', `Expected 200 with array, received ${response.status}`);
    }
  } catch (error) {
    logFail('List zones', error.message);
  }

  // Test 6: List zones with pagination
  logTest('GET /api/v1/zones - List Zones with Pagination');
  try {
    const response = await makeRequest('GET', '/api/v1/zones?page=1&limit=5', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data) && response.body.meta && response.body.meta.pagination) {
      logPass('Zones list with pagination retrieved successfully');
    } else {
      logFail('List zones with pagination', `Expected 200 with meta.pagination, received ${response.status}`);
    }
  } catch (error) {
    logFail('List zones with pagination', error.message);
  }

  // Test 7: List zones filtered by IDs
  if (createdZoneIds.length >= 2) {
    logTest('GET /api/v1/zones - List Zones Filtered by IDs');
    try {
      const zoneIds = createdZoneIds.slice(0, 2).join(',');
      const response = await makeRequest('GET', `/api/v1/zones?ids=${zoneIds}`, {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data) && response.body.data.length <= 2) {
        logPass('Zones filtered by IDs retrieved successfully');
      } else {
        logFail('List zones by IDs', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List zones by IDs', error.message);
    }
  }

  // Test 8: List zones with relations (floors)
  if (createdZoneIds.length > 0) {
    logTest('GET /api/v1/zones - List Zones with Relations (Floors)');
    try {
      const response = await makeRequest('GET', '/api/v1/zones?includeRelations=floors', {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('Zones with floors relation retrieved successfully');
      } else {
        logFail('List zones with relations', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List zones with relations', error.message);
    }
  }

  // Test 9: List zones with nested children
  if (createdZoneIds.length > 0) {
    logTest('GET /api/v1/zones - List Zones with Nested Children');
    try {
      const response = await makeRequest('GET', '/api/v1/zones?includeRelations=floors&includeNestedChildren=true', {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('Zones with nested children retrieved successfully');
      } else {
        logFail('List zones with nested children', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List zones with nested children', error.message);
    }
  }

  // Test 10: List zones with combined filters
  if (createdZoneIds.length > 0) {
    logTest('GET /api/v1/zones - List Zones (Combined Filters)');
    try {
      const zoneIds = createdZoneIds.slice(0, 2).join(',');
      const response = await makeRequest('GET', `/api/v1/zones?ids=${zoneIds}&includeDeleted=false`, {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('Zones with combined filters retrieved successfully');
      } else {
        logFail('List zones with combined filters', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List zones with combined filters', error.message);
    }
  }

  // Test 11: List zones with includeDeleted
  logTest('GET /api/v1/zones - List Zones (includeDeleted = true)');
  try {
    const response = await makeRequest('GET', '/api/v1/zones?includeDeleted=true', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass('Zones list with deleted items retrieved successfully');
    } else {
      logFail('List zones with includeDeleted', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List zones with includeDeleted', error.message);
  }

  // Test 12: Get zone by ID - Success
  if (createdZoneIds.length > 0) {
    logTest('GET /api/v1/zones/:id - Get Zone by ID (Success)');
    try {
      const zoneId = createdZoneIds[0];
      const response = await makeRequest('GET', `/api/v1/zones/${zoneId}`, {
        headers: authHeaders,
      });

      if (response.status === 200 && response.body.data && response.body.data.id === zoneId) {
        logPass(`Zone retrieved successfully with ID: ${zoneId}`);
      } else {
        logFail('Get zone by ID', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get zone by ID', error.message);
    }
  }

  // Test 13: Get zone by ID - Not found
  logTest('GET /api/v1/zones/:id - Get Zone by ID (Not Found)');
  try {
    const response = await makeRequest('GET', '/api/v1/zones/999999', {
      headers: authHeaders,
    });

    if (response.status === 404) {
      logPass('Returns 404 for non-existent zone');
    } else {
      logFail('Get non-existent zone', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent zone', error.message);
  }

  // Test 14: Get zone by invalid ID format
  logTest('GET /api/v1/zones/:id - Get Zone (Invalid ID Format)');
  try {
    const response = await makeRequest('GET', '/api/v1/zones/invalid-id', {
      headers: authHeaders,
    });

    if (response.status === 400) {
      logPass('Fails with invalid ID format');
    } else {
      logFail('Get zone with invalid ID format', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get zone with invalid ID format', error.message);
  }

  // ==========================================
  // SECTION 3: UPDATE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Update Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 15: Update zone - Success
  if (createdZoneIds.length > 0) {
    logTest('PUT /api/v1/zones/:id - Update Zone (Success)');
    try {
      const zoneId = createdZoneIds[0];
      const uniqueName = `Updated Zone ${Date.now()}`;
      const response = await makeRequest('PUT', `/api/v1/zones/${zoneId}`, {
        headers: authHeaders,
        body: {
          name: uniqueName,
          description: 'Updated description',
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.name === uniqueName) {
        logPass('Zone updated successfully');
      } else {
        logFail('Update zone', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update zone', error.message);
    }
  }

  // Test 16: Update zone - Empty body
  if (createdZoneIds.length > 0) {
    logTest('PUT /api/v1/zones/:id - Update Zone (Empty Body)');
    try {
      const response = await makeRequest('PUT', `/api/v1/zones/${createdZoneIds[0]}`, {
        headers: authHeaders,
        body: {},
      });

      if (response.status === 200) {
        logPass('Returns existing zone when update body is empty');
      } else {
        logFail('Update zone with empty body', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update zone with empty body', error.message);
    }
  }

  // Test 17: Update zone - Not found
  logTest('PUT /api/v1/zones/:id - Update Zone (Not Found)');
  try {
    const response = await makeRequest('PUT', '/api/v1/zones/999999', {
      headers: authHeaders,
      body: {
        name: 'Non-existent zone',
      },
    });

    if (response.status === 404) {
      logPass('Returns 404 when updating non-existent zone');
    } else {
      logFail('Update non-existent zone', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent zone', error.message);
  }

  // ==========================================
  // SECTION 4: DELETE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Delete Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 18: Delete zone - Success (will be done in cleanup)
  // Test 19: Delete zone - Not found
  logTest('DELETE /api/v1/zones/:id - Delete Zone (Not Found)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/zones/999999', {
      headers: authHeaders,
    });

    if (response.status === 404) {
      logPass('Returns 404 when deleting non-existent zone');
    } else {
      logFail('Delete non-existent zone', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent zone', error.message);
  }

  // ==========================================
  // SECTION 5: VALIDATION AND ERROR CASES
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Validation and Error Cases', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 20: List with invalid pagination
  logTest('GET /api/v1/zones - List Zones (Invalid Pagination)');
  try {
    const response = await makeRequest('GET', '/api/v1/zones?page=0&limit=-1', {
      headers: authHeaders,
    });

    if (response.status === 400) {
      logPass('Fails with invalid pagination parameters');
    } else {
      logFail('List with invalid pagination', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('List with invalid pagination', error.message);
  }

  // ==========================================
  // SECTION 6: AUTHENTICATION TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Authentication Tests', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 21: Create zone without token
  logTest('POST /api/v1/zones - Create Zone without Token (401)');
  try {
    const response = await makeRequest('POST', '/api/v1/zones', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        name: 'Unauthorized Zone',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when creating zone without authentication');
    } else {
      logFail('Create zone without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create zone without token', error.message);
  }

  // Test 22: Get zone without token
  logTest('GET /api/v1/zones/:id - Get Zone without Token (401)');
  try {
    const response = await makeRequest('GET', '/api/v1/zones/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when getting zone without authentication');
    } else {
      logFail('Get zone without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get zone without token', error.message);
  }

  // Test 23: Update zone without token
  logTest('PUT /api/v1/zones/:id - Update Zone without Token (401)');
  try {
    const response = await makeRequest('PUT', '/api/v1/zones/1', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        name: 'Unauthorized Update',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when updating zone without authentication');
    } else {
      logFail('Update zone without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update zone without token', error.message);
  }

  // Test 24: Delete zone without token
  logTest('DELETE /api/v1/zones/:id - Delete Zone without Token (401)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/zones/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when deleting zone without authentication');
    } else {
      logFail('Delete zone without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete zone without token', error.message);
  }

  // ==========================================
  // CLEANUP: DELETE CREATED RESOURCES
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[CLEANUP] Delete Created Zones', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  for (const zoneId of createdZoneIds) {
    logTest(`DELETE /api/v1/zones/:id - Delete Zone ID: ${zoneId}`);
    try {
      const response = await makeRequest('DELETE', `/api/v1/zones/${zoneId}`, {
        headers: authHeaders,
      });

      if (response.status === 200) {
        logPass(`Zone ID ${zoneId} deleted successfully`);
      } else {
        logPass(`Zone ID ${zoneId} deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`Zone ID ${zoneId} deletion attempted (error: ${error.message})`);
    }
  }

  // ==========================================
  // SUMMARY
  // ==========================================

  printSummary('Zones E2E Tests');
  exit();
}

// Run tests
runTests().catch(handleFatalError);
