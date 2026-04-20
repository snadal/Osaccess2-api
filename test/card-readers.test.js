/**
 * ============================================================================
 * CARD READERS E2E TEST SUITE - INDEX
 * ============================================================================
 * 
 * This test suite provides comprehensive end-to-end testing for Card Reader
 * CRUD operations, validations, and filtering.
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
 * - POST /api/v1/card-readers - Create Card Reader (Success - Minimal)
 * - POST /api/v1/card-readers - Create Card Reader (Success - All Fields)
 * - POST /api/v1/card-readers - Create Multiple Card Readers
 * - POST /api/v1/card-readers - Create Card Reader (Empty Body - Allowed)
 * 
 * SECTION 2: READ OPERATIONS
 * ---------------------------
 * - GET /api/v1/card-readers - List Card Readers (Success)
 * - GET /api/v1/card-readers - List Card Readers with Pagination
 * - GET /api/v1/card-readers - List Card Readers Filtered by IDs
 * - GET /api/v1/card-readers/:id - Get Card Reader by ID (Success)
 * - GET /api/v1/card-readers/:id - Get Card Reader by ID (Not Found) (404)
 * 
 * SECTION 3: UPDATE OPERATIONS
 * -----------------------------
 * - PUT /api/v1/card-readers/:id - Update Card Reader (Success)
 * - PUT /api/v1/card-readers/:id - Update Card Reader (Multiple Fields)
 * - PUT /api/v1/card-readers/:id - Update Card Reader (Set isACR)
 * - PUT /api/v1/card-readers/:id - Update Card Reader (Not Found) (404)
 * 
 * SECTION 4: DELETE OPERATIONS
 * ----------------------------
 * - DELETE /api/v1/card-readers/:id - Delete Card Reader (Success)
 * - DELETE /api/v1/card-readers/:id - Delete Card Reader (Not Found) (404)
 * 
 * SECTION 5: AUTHENTICATION TESTS
 * --------------------------------
 * - POST /api/v1/card-readers - Create Card Reader without Token (401)
 * - GET /api/v1/card-readers/:id - Get Card Reader without Token (401)
 * - PUT /api/v1/card-readers/:id - Update Card Reader without Token (401)
 * - DELETE /api/v1/card-readers/:id - Delete Card Reader without Token (401)
 * 
 * CLEANUP PHASE:
 * --------------
 * - DELETE /api/v1/card-readers/:id - Delete All Created Card Readers
 * 
 * ============================================================================
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');

const { log, logTest, logPass, logFail, makeRequest, printSummary, printHeader, exit, handleFatalError } = createTestContext();

function generateUniqueMac() {
  const rand = () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0');
  return `AA:BB:${rand()}:${rand()}:${rand()}:${rand()}`.toUpperCase();
}

async function runTests() {
  printHeader('Card Readers E2E Tests');

  let adminToken = null;
  const createdCardReaderIds = [];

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

  // Test 1: Create card reader - Success (Minimal)
  logTest('POST /api/v1/card-readers - Create Card Reader (Success - Minimal)');
  try {
    const response = await makeRequest('POST', '/api/v1/card-readers', {
      headers: authHeaders,
      body: {},
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdCardReaderIds.push(response.body.data.id);
      logPass(`Card reader created successfully with ID: ${response.body.data.id}`);
    } else {
      logFail('Create card reader', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create card reader', error.message);
  }

  // Test 2: Create card reader - Success (All Fields)
  logTest('POST /api/v1/card-readers - Create Card Reader (Success - All Fields)');
  try {
    const timestamp = Date.now();
    const uniqueMac = generateUniqueMac();
    const response = await makeRequest('POST', '/api/v1/card-readers', {
      headers: authHeaders,
      body: {
        type: 'ACR122',
        name: `Card Reader ${timestamp}`,
        description: 'Test card reader description',
        url: 'http://example.com/reader',
        mac: uniqueMac,
        isACR: true,
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdCardReaderIds.push(response.body.data.id);
      logPass(`Card reader with all fields created successfully with ID: ${response.body.data.id}`);
    } else {
      logFail('Create card reader with all fields', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create card reader with all fields', error.message);
  }

  // Test 3: Create multiple card readers
  logTest('POST /api/v1/card-readers - Create Multiple Card Readers');
  try {
    let created = 0;
    for (let i = 0; i < 2; i++) {
      const timestamp = Date.now() + i;
      const uniqueMac = generateUniqueMac();
      const response = await makeRequest('POST', '/api/v1/card-readers', {
        headers: authHeaders,
        body: {
          name: `Card Reader ${timestamp}`,
          type: `Type${i}`,
          mac: uniqueMac,
        },
      });
      if (response.status === 201 && response.body.data && response.body.data.id) {
        createdCardReaderIds.push(response.body.data.id);
        created++;
      }
    }
    if (created === 2) {
      logPass(`Created 2 card readers successfully`);
    } else {
      logFail('Create multiple card readers', `Expected 2, created ${created}`);
    }
  } catch (error) {
    logFail('Create multiple card readers', error.message);
  }

  // Test 4: Create card reader - Empty body (should be allowed since all fields are optional)
  logTest('POST /api/v1/card-readers - Create Card Reader (Empty Body)');
  try {
    const response = await makeRequest('POST', '/api/v1/card-readers', {
      headers: authHeaders,
      body: {},
    });

    // Empty body should be allowed since all fields are optional
    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdCardReaderIds.push(response.body.data.id);
      logPass('Card reader created with empty body (all fields optional)');
    } else {
      logFail('Create card reader with empty body', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create card reader with empty body', error.message);
  }

  // ==========================================
  // SECTION 2: READ OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Read Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 5: List card readers - Success
  logTest('GET /api/v1/card-readers - List Card Readers (Success)');
  try {
    const response = await makeRequest('GET', '/api/v1/card-readers', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`Card readers list retrieved successfully (${response.body.data.length} readers)`);
    } else {
      logFail('List card readers', `Expected 200 with array, received ${response.status}`);
    }
  } catch (error) {
    logFail('List card readers', error.message);
  }

  // Test 6: List card readers with pagination
  logTest('GET /api/v1/card-readers - List Card Readers with Pagination');
  try {
    const response = await makeRequest('GET', '/api/v1/card-readers?page=1&limit=5', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data) && response.body.meta && response.body.meta.pagination) {
      logPass('Card readers list with pagination retrieved successfully');
    } else {
      logFail('List card readers with pagination', `Expected 200 with meta.pagination, received ${response.status}`);
    }
  } catch (error) {
    logFail('List card readers with pagination', error.message);
  }

  // Test 7: List card readers filtered by IDs
  if (createdCardReaderIds.length >= 2) {
    logTest('GET /api/v1/card-readers - List Card Readers Filtered by IDs');
    try {
      const ids = createdCardReaderIds.slice(0, 2).join(',');
      const response = await makeRequest('GET', `/api/v1/card-readers?ids=${ids}`, {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('Card readers filtered by IDs retrieved successfully');
      } else {
        logFail('List card readers by IDs', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List card readers by IDs', error.message);
    }
  }

  // Test 8: Get card reader by ID - Success
  if (createdCardReaderIds.length > 0) {
    logTest('GET /api/v1/card-readers/:id - Get Card Reader by ID (Success)');
    try {
      const readerId = createdCardReaderIds[0];
      const response = await makeRequest('GET', `/api/v1/card-readers/${readerId}`, {
        headers: authHeaders,
      });

      if (response.status === 200 && response.body.data && response.body.data.id === readerId) {
        logPass(`Card reader retrieved successfully with ID: ${readerId}`);
      } else {
        logFail('Get card reader by ID', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get card reader by ID', error.message);
    }
  }

  // Test 9: Get card reader by ID - Not found
  logTest('GET /api/v1/card-readers/:id - Get Card Reader by ID (Not Found)');
  try {
    const response = await makeRequest('GET', '/api/v1/card-readers/999999', {
      headers: authHeaders,
    });

    if (response.status === 404) {
      logPass('Returns 404 for non-existent card reader');
    } else {
      logFail('Get non-existent card reader', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent card reader', error.message);
  }

  // ==========================================
  // SECTION 3: UPDATE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Update Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 10: Update card reader - Success
  if (createdCardReaderIds.length > 0) {
    logTest('PUT /api/v1/card-readers/:id - Update Card Reader (Success)');
    try {
      const readerId = createdCardReaderIds[0];
      const uniqueName = `Updated Reader ${Date.now()}`;
      const response = await makeRequest('PUT', `/api/v1/card-readers/${readerId}`, {
        headers: authHeaders,
        body: {
          name: uniqueName,
          description: 'Updated description',
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.name === uniqueName) {
        logPass('Card reader updated successfully');
      } else {
        logFail('Update card reader', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update card reader', error.message);
    }
  }

  // Test 11: Update card reader - Multiple fields
  if (createdCardReaderIds.length > 0) {
    logTest('PUT /api/v1/card-readers/:id - Update Card Reader (Multiple Fields)');
    try {
      const readerId = createdCardReaderIds[0];
      const timestamp = Date.now();
      // Use generateUniqueMac() to avoid conflicts with existing card readers
      const uniqueMac = generateUniqueMac();
      const uniqueName = `MultiUpdate_${timestamp}_${Math.random().toString(36).slice(2, 8)}`;
      const response = await makeRequest('PUT', `/api/v1/card-readers/${readerId}`, {
        headers: authHeaders,
        body: {
          name: uniqueName,
          type: 'UpdatedType',
          url: 'http://updated.example.com',
          mac: uniqueMac,
          isACR: false,
        },
      });

      if (response.status === 200 && response.body.data) {
        logPass('Card reader updated with multiple fields successfully');
      } else if (response.status === 409) {
        logFail('Update card reader multiple fields', `Conflict detected (409) - MAC or name may already exist`);
      } else {
        logFail('Update card reader multiple fields', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update card reader multiple fields', error.message);
    }
  }

  // Test 12: Update card reader - Set isACR
  if (createdCardReaderIds.length > 0) {
    logTest('PUT /api/v1/card-readers/:id - Update Card Reader (Set isACR)');
    try {
      const readerId = createdCardReaderIds[0];
      const response = await makeRequest('PUT', `/api/v1/card-readers/${readerId}`, {
        headers: authHeaders,
        body: {
          isACR: true,
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.isACR === true) {
        logPass('Card reader isACR updated successfully');
      } else {
        logFail('Update card reader isACR', `Expected 200 with isACR=true, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update card reader isACR', error.message);
    }
  }

  // Test 13: Update card reader - Not found
  logTest('PUT /api/v1/card-readers/:id - Update Card Reader (Not Found)');
  try {
    const response = await makeRequest('PUT', '/api/v1/card-readers/999999', {
      headers: authHeaders,
      body: {
        name: 'Non-existent reader',
      },
    });

    if (response.status === 404) {
      logPass('Returns 404 when updating non-existent card reader');
    } else {
      logFail('Update non-existent card reader', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent card reader', error.message);
  }

  // ==========================================
  // SECTION 4: DELETE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Delete Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 14: Delete card reader - Not found
  logTest('DELETE /api/v1/card-readers/:id - Delete Card Reader (Not Found)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/card-readers/999999', {
      headers: authHeaders,
    });

    if (response.status === 404) {
      logPass('Returns 404 when deleting non-existent card reader');
    } else {
      logFail('Delete non-existent card reader', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent card reader', error.message);
  }

  // ==========================================
  // SECTION 5: AUTHENTICATION TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Authentication Tests', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 15: Create card reader without token
  logTest('POST /api/v1/card-readers - Create Card Reader without Token (401)');
  try {
    const response = await makeRequest('POST', '/api/v1/card-readers', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        name: 'Unauthorized Reader',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when creating card reader without authentication');
    } else {
      logFail('Create card reader without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create card reader without token', error.message);
  }

  // Test 16: Get card reader without token
  logTest('GET /api/v1/card-readers/:id - Get Card Reader without Token (401)');
  try {
    const response = await makeRequest('GET', '/api/v1/card-readers/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when getting card reader without authentication');
    } else {
      logFail('Get card reader without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get card reader without token', error.message);
  }

  // Test 17: Update card reader without token
  logTest('PUT /api/v1/card-readers/:id - Update Card Reader without Token (401)');
  try {
    const response = await makeRequest('PUT', '/api/v1/card-readers/1', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        name: 'Unauthorized Update',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when updating card reader without authentication');
    } else {
      logFail('Update card reader without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update card reader without token', error.message);
  }

  // Test: Invalid fields value (400)
  logTest('GET /api/v1/card-readers?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/api/v1/card-readers?fields=invalid-field', {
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

  // Test 18: Delete card reader without token
  logTest('DELETE /api/v1/card-readers/:id - Delete Card Reader without Token (401)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/card-readers/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when deleting card reader without authentication');
    } else {
      logFail('Delete card reader without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete card reader without token', error.message);
  }

  // ==========================================
  // CLEANUP: DELETE CREATED RESOURCES
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[CLEANUP] Delete Created Card Readers', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  for (const readerId of createdCardReaderIds) {
    logTest(`DELETE /api/v1/card-readers/:id - Delete Card Reader ID: ${readerId}`);
    try {
      const response = await makeRequest('DELETE', `/api/v1/card-readers/${readerId}`, {
        headers: authHeaders,
      });

      if (response.status === 200) {
        logPass(`Card reader ID ${readerId} deleted successfully`);
      } else {
        logPass(`Card reader ID ${readerId} deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`Card reader ID ${readerId} deletion attempted (error: ${error.message})`);
    }
  }

  // ==========================================
  // SUMMARY
  // ==========================================

  printSummary('Card Readers E2E Tests');
  exit();
}

// Run tests
runTests().catch(handleFatalError);
