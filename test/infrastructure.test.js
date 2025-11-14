const { BASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');

// Console colors
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

let passed = 0;
let failed = 0;
const failures = [];

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logTest(name) {
  log(`\n[TEST] ${name}`, 'cyan');
}

function logPass(message) {
  log(`  [OK] ${message}`, 'green');
  passed++;
}

function logFail(message, error) {
  log(`  [FAIL] ${message}`, 'red');
  if (error) {
    log(`     Error: ${error}`, 'red');
  }
  failed++;
  failures.push({ test: message, error });
}

async function makeRequest(method, endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  if (options.body) {
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));
    return {
      status: response.status,
      body: data,
      headers: response.headers,
    };
  } catch (error) {
    throw new Error(`Request failed: ${error.message}`);
  }
}

async function runTests() {
  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[START] Starting Infrastructure CRUD E2E Tests', 'blue');
  log(`[URL] Base URL: ${BASE_URL}`, 'blue');
  log('═══════════════════════════════════════════════════════════\n', 'blue');

  let adminToken = null;
  const createdResources = {
    zones: [],
    floors: [],
    spaces: [],
    subSpaces: [],
    lockSlots: [],
  };

  // ==========================================
  // INITIAL LOGIN: Get admin token
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SETUP] Initial Admin Login', 'blue');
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
      logPass('Admin login successful, token obtained');
    } else {
      logFail('Admin login', `Status: ${response.status}`);
      log('\n[ERROR] Cannot proceed without admin token', 'red');
      process.exit(1);
    }
  } catch (error) {
    logFail('Admin login', error.message);
    log('\n[ERROR] Cannot proceed without admin token', 'red');
    process.exit(1);
  }

  const authHeaders = {
    'x-tenant-id': TENANT_ID,
    'Authorization': `Bearer ${adminToken}`,
  };

  // ==========================================
  // SECTION 1: ZONES CRUD
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Zones CRUD Operations', 'blue');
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
      createdResources.zones.push(response.body.data.id);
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
    let created = 0;
    for (let i = 0; i < 3; i++) {
      const response = await makeRequest('POST', '/api/v1/zones', {
        headers: authHeaders,
        body: {
          name: `Test Zone ${Date.now()}-${i}`,
        },
      });
      if (response.status === 201 && response.body.data && response.body.data.id) {
        createdResources.zones.push(response.body.data.id);
        created++;
      }
    }
    if (created === 3) {
      logPass(`Created 3 zones successfully`);
    } else {
      logFail('Create multiple zones', `Expected 3, created ${created}`);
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

  // Test 4: List zones - Success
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

  // Test 5: Get zone by ID - Success
  if (createdResources.zones.length > 0) {
    logTest('GET /api/v1/zones/:id - Get Zone by ID (Success)');
    try {
      const zoneId = createdResources.zones[0];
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

  // Test 6: Get zone by ID - Not found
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

  // Test 7: Update zone - Success
  if (createdResources.zones.length > 0) {
    logTest('PUT /api/v1/zones/:id - Update Zone (Success)');
    try {
      const zoneId = createdResources.zones[0];
      const response = await makeRequest('PUT', `/api/v1/zones/${zoneId}`, {
        headers: authHeaders,
        body: {
          name: 'Updated Zone Name',
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.name === 'Updated Zone Name') {
        logPass('Zone updated successfully');
      } else {
        logFail('Update zone', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update zone', error.message);
    }
  }

  // ==========================================
  // SECTION 2: FLOORS CRUD
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Floors CRUD Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 8: Create floor - Success
  if (createdResources.zones.length > 0) {
    logTest('POST /api/v1/floors - Create Floor (Success)');
    try {
      const zoneId = createdResources.zones[0];
      const response = await makeRequest('POST', '/api/v1/floors', {
        headers: authHeaders,
        body: {
          zoneId: zoneId,
          name: `Test Floor ${Date.now()}`,
          description: 'Test floor description',
        },
      });

      if (response.status === 201 && response.body.data && response.body.data.id) {
        createdResources.floors.push(response.body.data.id);
        logPass(`Floor created successfully with ID: ${response.body.data.id}`);
      } else {
        logFail('Create floor', `Expected 201, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create floor', error.message);
    }
  }

  // Test 9: Create multiple floors
  if (createdResources.zones.length > 0) {
    logTest('POST /api/v1/floors - Create Multiple Floors');
    try {
      const zoneId = createdResources.zones[0];
      let created = 0;
      for (let i = 0; i < 2; i++) {
        const response = await makeRequest('POST', '/api/v1/floors', {
          headers: authHeaders,
          body: {
            zoneId: zoneId,
            name: `Test Floor ${Date.now()}-${i}`,
          },
        });
        if (response.status === 201 && response.body.data && response.body.data.id) {
          createdResources.floors.push(response.body.data.id);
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
  }

  // Test 10: Create floor - Missing zoneId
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

  // Test 11: Create floor - Missing name
  if (createdResources.zones.length > 0) {
    logTest('POST /api/v1/floors - Create Floor (Missing Name)');
    try {
      const response = await makeRequest('POST', '/api/v1/floors', {
        headers: authHeaders,
        body: {
          zoneId: createdResources.zones[0],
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
  }

  // Test 12: List floors - Success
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

  // Test 13: Get floor by ID - Success
  if (createdResources.floors.length > 0) {
    logTest('GET /api/v1/floors/:id - Get Floor by ID (Success)');
    try {
      const floorId = createdResources.floors[0];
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

  // Test 14: Update floor - Success
  if (createdResources.floors.length > 0) {
    logTest('PUT /api/v1/floors/:id - Update Floor (Success)');
    try {
      const floorId = createdResources.floors[0];
      // Use a unique name to avoid conflicts
      const uniqueName = `Updated Floor ${Date.now()}`;
      const response = await makeRequest('PUT', `/api/v1/floors/${floorId}`, {
        headers: authHeaders,
        body: {
          name: uniqueName,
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

  // ==========================================
  // SECTION 3: SPACES CRUD
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Spaces CRUD Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 15: Create space - Success (ROOM)
  if (createdResources.floors.length > 0) {
    logTest('POST /api/v1/spaces - Create Space ROOM (Success)');
    try {
      const floorId = createdResources.floors[0];
      const response = await makeRequest('POST', '/api/v1/spaces', {
        headers: authHeaders,
        body: {
          floorId: floorId,
          type: 'room',
          code: Date.now() % 10000, // Unique code
          description: 'Test room space',
        },
      });

      if (response.status === 201 && response.body.data && response.body.data.id) {
        createdResources.spaces.push(response.body.data.id);
        logPass(`Space (ROOM) created successfully with ID: ${response.body.data.id}`);
      } else {
        logFail('Create space ROOM', `Expected 201, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create space ROOM', error.message);
    }
  }

  // Test 16: Create space - Success (COMMON_AREA)
  if (createdResources.floors.length > 0) {
    logTest('POST /api/v1/spaces - Create Space COMMON_AREA (Success)');
    try {
      const floorId = createdResources.floors[0];
      const response = await makeRequest('POST', '/api/v1/spaces', {
        headers: authHeaders,
        body: {
          floorId: floorId,
          type: 'commonArea',
          code: (Date.now() + 1) % 10000,
          description: 'Test common area',
        },
      });

      if (response.status === 201 && response.body.data && response.body.data.id) {
        createdResources.spaces.push(response.body.data.id);
        logPass(`Space (COMMON_AREA) created successfully with ID: ${response.body.data.id}`);
      } else {
        logFail('Create space COMMON_AREA', `Expected 201, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create space COMMON_AREA', error.message);
    }
  }

  // Test 17: Create multiple spaces
  if (createdResources.floors.length > 0) {
    logTest('POST /api/v1/spaces - Create Multiple Spaces');
    try {
      const floorId = createdResources.floors[0];
      let created = 0;
      for (let i = 0; i < 2; i++) {
        const response = await makeRequest('POST', '/api/v1/spaces', {
          headers: authHeaders,
          body: {
            floorId: floorId,
            type: 'room',
            code: (Date.now() + i + 10) % 10000,
          },
        });
        if (response.status === 201 && response.body.data && response.body.data.id) {
          createdResources.spaces.push(response.body.data.id);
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
  }

  // Test 18: Create space - Missing required fields
  logTest('POST /api/v1/spaces - Create Space (Missing Fields)');
  try {
    const response = await makeRequest('POST', '/api/v1/spaces', {
      headers: authHeaders,
      body: {
        type: 'room',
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

  // Test 19: Create space - Invalid type
  if (createdResources.floors.length > 0) {
    logTest('POST /api/v1/spaces - Create Space (Invalid Type)');
    try {
      const response = await makeRequest('POST', '/api/v1/spaces', {
        headers: authHeaders,
        body: {
          floorId: createdResources.floors[0],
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
  }

  // Test 20: List spaces - Success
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

  // Test 21: Get space by ID - Success
  if (createdResources.spaces.length > 0) {
    logTest('GET /api/v1/spaces/:id - Get Space by ID (Success)');
    try {
      const spaceId = createdResources.spaces[0];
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

  // Test 22: Update space - Success
  if (createdResources.spaces.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Success)');
    try {
      const spaceId = createdResources.spaces[0];
      const response = await makeRequest('PUT', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
        body: {
          description: 'Updated space description',
        },
      });

      if (response.status === 200) {
        logPass('Space updated successfully');
      } else {
        logFail('Update space', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update space', error.message);
    }
  }

  // ==========================================
  // SECTION 4: SUB-SPACES CRUD
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Sub-Spaces CRUD Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 23: Create sub-space - Success (DEFAULT)
  if (createdResources.spaces.length > 0) {
    logTest('POST /api/v1/sub-spaces - Create SubSpace DEFAULT (Success)');
    try {
      const spaceId = createdResources.spaces[0];
      const response = await makeRequest('POST', '/api/v1/sub-spaces', {
        headers: authHeaders,
        body: {
          spaceId: spaceId,
          type: 'default',
          name: `Test SubSpace ${Date.now()}`,
        },
      });

      if (response.status === 201 && response.body.data && response.body.data.id) {
        createdResources.subSpaces.push(response.body.data.id);
        logPass(`SubSpace (DEFAULT) created successfully with ID: ${response.body.data.id}`);
      } else {
        logFail('Create sub-space DEFAULT', `Expected 201, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create sub-space DEFAULT', error.message);
    }
  }

  // Test 24: Create sub-space - Success (COMPLEMENTARY)
  if (createdResources.spaces.length > 0) {
    logTest('POST /api/v1/sub-spaces - Create SubSpace COMPLEMENTARY (Success)');
    try {
      const spaceId = createdResources.spaces[0];
      const response = await makeRequest('POST', '/api/v1/sub-spaces', {
        headers: authHeaders,
        body: {
          spaceId: spaceId,
          type: 'complementary',
          name: `Test Complementary ${Date.now()}`,
        },
      });

      if (response.status === 201 && response.body.data && response.body.data.id) {
        createdResources.subSpaces.push(response.body.data.id);
        logPass(`SubSpace (COMPLEMENTARY) created successfully with ID: ${response.body.data.id}`);
      } else {
        logFail('Create sub-space COMPLEMENTARY', `Expected 201, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create sub-space COMPLEMENTARY', error.message);
    }
  }

  // Test 25: Create multiple sub-spaces (COMPLEMENTARY only, since DEFAULT is limited to 1 per space)
  if (createdResources.spaces.length > 0) {
    logTest('POST /api/v1/sub-spaces - Create Multiple SubSpaces (COMPLEMENTARY)');
    try {
      const spaceId = createdResources.spaces[0];
      let created = 0;
      for (let i = 0; i < 2; i++) {
        const response = await makeRequest('POST', '/api/v1/sub-spaces', {
          headers: authHeaders,
          body: {
            spaceId: spaceId,
            type: 'complementary', // Use complementary since only 1 default is allowed per space
            name: `Test Complementary ${Date.now()}-${i}`,
          },
        });
        if (response.status === 201 && response.body.data && response.body.data.id) {
          createdResources.subSpaces.push(response.body.data.id);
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
  }

  // Test 26: Create sub-space - Missing type
  if (createdResources.spaces.length > 0) {
    logTest('POST /api/v1/sub-spaces - Create SubSpace (Missing Type)');
    try {
      const response = await makeRequest('POST', '/api/v1/sub-spaces', {
        headers: authHeaders,
        body: {
          spaceId: createdResources.spaces[0],
          name: 'SubSpace without type',
        },
      });

      if (response.status === 400) {
        logPass('Fails when type is missing');
      } else {
        logFail('Create sub-space without type', `Expected 400, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create sub-space without type', error.message);
    }
  }

  // Test 27: Create sub-space - Invalid type
  if (createdResources.spaces.length > 0) {
    logTest('POST /api/v1/sub-spaces - Create SubSpace (Invalid Type)');
    try {
      const response = await makeRequest('POST', '/api/v1/sub-spaces', {
        headers: authHeaders,
        body: {
          spaceId: createdResources.spaces[0],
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
  }

  // Test 28: List sub-spaces - Success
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

  // Test 29: Get sub-space by ID - Success
  if (createdResources.subSpaces.length > 0) {
    logTest('GET /api/v1/sub-spaces/:id - Get SubSpace by ID (Success)');
    try {
      const subSpaceId = createdResources.subSpaces[0];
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

  // Test 30: Update sub-space - Success
  if (createdResources.subSpaces.length > 0) {
    logTest('PUT /api/v1/sub-spaces/:id - Update SubSpace (Success)');
    try {
      const subSpaceId = createdResources.subSpaces[0];
      const response = await makeRequest('PUT', `/api/v1/sub-spaces/${subSpaceId}`, {
        headers: authHeaders,
        body: {
          name: 'Updated SubSpace Name',
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.name === 'Updated SubSpace Name') {
        logPass('SubSpace updated successfully');
      } else {
        logFail('Update sub-space', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update sub-space', error.message);
    }
  }

  // ==========================================
  // SECTION 5: LOCK-SLOTS CRUD
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Lock-Slots CRUD Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 31: Create lock-slot - Success
  if (createdResources.subSpaces.length > 0) {
    logTest('POST /api/v1/lock-slots - Create LockSlot (Success)');
    try {
      const subSpaceId = createdResources.subSpaces[0];
      const response = await makeRequest('POST', '/api/v1/lock-slots', {
        headers: authHeaders,
        body: {
          subSpaceId: subSpaceId,
          name: `Test LockSlot ${Date.now()}`,
        },
      });

      if (response.status === 201 && response.body.data && response.body.data.id) {
        createdResources.lockSlots.push(response.body.data.id);
        logPass(`LockSlot created successfully with ID: ${response.body.data.id}`);
      } else {
        logFail('Create lock-slot', `Expected 201, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create lock-slot', error.message);
    }
  }

  // Test 32: Create multiple lock-slots
  if (createdResources.subSpaces.length > 0) {
    logTest('POST /api/v1/lock-slots - Create Multiple LockSlots');
    try {
      const subSpaceId = createdResources.subSpaces[0];
      let created = 0;
      for (let i = 0; i < 2; i++) {
        const response = await makeRequest('POST', '/api/v1/lock-slots', {
          headers: authHeaders,
          body: {
            subSpaceId: subSpaceId,
            name: `Test LockSlot ${Date.now()}-${i}`,
          },
        });
        if (response.status === 201 && response.body.data && response.body.data.id) {
          createdResources.lockSlots.push(response.body.data.id);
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
  }

  // Test 33: Create lock-slot - Missing subSpaceId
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

  // Test 34: List lock-slots - Success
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

  // Test 35: Get lock-slot by ID - Success
  if (createdResources.lockSlots.length > 0) {
    logTest('GET /api/v1/lock-slots/:id - Get LockSlot by ID (Success)');
    try {
      const lockSlotId = createdResources.lockSlots[0];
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

  // Test 36: Update lock-slot - Success
  if (createdResources.lockSlots.length > 0) {
    logTest('PUT /api/v1/lock-slots/:id - Update LockSlot (Success)');
    try {
      const lockSlotId = createdResources.lockSlots[0];
      const response = await makeRequest('PUT', `/api/v1/lock-slots/${lockSlotId}`, {
        headers: authHeaders,
        body: {
          name: 'Updated LockSlot Name',
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.name === 'Updated LockSlot Name') {
        logPass('LockSlot updated successfully');
      } else {
        logFail('Update lock-slot', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update lock-slot', error.message);
    }
  }

  // ==========================================
  // SECTION 6: ADVANCED QUERYING AND FILTERING
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Advanced Querying and Filtering', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 44: List zones with pagination
  logTest('GET /api/v1/zones - List Zones with Pagination');
  try {
    const response = await makeRequest('GET', '/api/v1/zones?page=1&limit=5', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass('Zones list with pagination retrieved successfully');
    } else {
      logFail('List zones with pagination', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List zones with pagination', error.message);
  }

  // Test 45: List zones filtered by IDs
  if (createdResources.zones.length >= 2) {
    logTest('GET /api/v1/zones - List Zones Filtered by IDs');
    try {
      const zoneIds = createdResources.zones.slice(0, 2).join(',');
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

  // Test 46: List zones with relations (floors)
  if (createdResources.zones.length > 0) {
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

  // Test 47: List zones with nested children
  if (createdResources.zones.length > 0) {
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

  // Test 48: List floors filtered by IDs
  if (createdResources.floors.length > 0) {
    logTest('GET /api/v1/floors - List Floors Filtered by IDs');
    try {
      const floorIds = createdResources.floors.slice(0, 2).join(',');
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

  // Test 49: List floors filtered by name
  if (createdResources.floors.length > 0) {
    logTest('GET /api/v1/floors - List Floors Filtered by Name');
    try {
      const response = await makeRequest('GET', '/api/v1/floors?name=Updated', {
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

  // Test 50: List floors with relations (spaces)
  if (createdResources.floors.length > 0) {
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

  // Test 51: List spaces filtered by type (ROOM)
  logTest('GET /api/v1/spaces - List Spaces Filtered by Type (ROOM)');
  try {
    const response = await makeRequest('GET', '/api/v1/spaces?types=room', {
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

  // Test 52: List spaces filtered by type (COMMON_AREA)
  logTest('GET /api/v1/spaces - List Spaces Filtered by Type (COMMON_AREA)');
  try {
    const response = await makeRequest('GET', '/api/v1/spaces?types=commonArea', {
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

  // Test 53: List spaces filtered by multiple types
  logTest('GET /api/v1/spaces - List Spaces Filtered by Multiple Types');
  try {
    const response = await makeRequest('GET', '/api/v1/spaces?types=room&types=commonArea', {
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

  // Test 54: List spaces with relations (subSpaces)
  if (createdResources.spaces.length > 0) {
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

  // Test 55: List spaces with nested children
  if (createdResources.spaces.length > 0) {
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

  // Test 56: List sub-spaces filtered by spaceId
  if (createdResources.spaces.length > 0 && createdResources.subSpaces.length > 0) {
    logTest('GET /api/v1/sub-spaces - List SubSpaces Filtered by Space');
    try {
      const spaceId = createdResources.spaces[0];
      const response = await makeRequest('GET', `/api/v1/sub-spaces?spaceIds=${spaceId}`, {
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

  // Test 57: List sub-spaces filtered by type
  logTest('GET /api/v1/sub-spaces - List SubSpaces Filtered by Type');
  try {
    const response = await makeRequest('GET', '/api/v1/sub-spaces?types=complementary', {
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

  // Test 58: List sub-spaces with relations (lockSlots)
  if (createdResources.subSpaces.length > 0) {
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

  // Test 59: List lock-slots filtered by subSpaceId
  if (createdResources.subSpaces.length > 0 && createdResources.lockSlots.length > 0) {
    logTest('GET /api/v1/lock-slots - List LockSlots Filtered by SubSpace');
    try {
      const subSpaceId = createdResources.subSpaces[0];
      const response = await makeRequest('GET', `/api/v1/lock-slots?subSpaceIds=${subSpaceId}`, {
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

  // Test 60: List lock-slots filtered by spaceId (hierarchical filter)
  if (createdResources.spaces.length > 0 && createdResources.lockSlots.length > 0) {
    logTest('GET /api/v1/lock-slots - List LockSlots Filtered by Space (Hierarchical)');
    try {
      const spaceId = createdResources.spaces[0];
      const response = await makeRequest('GET', `/api/v1/lock-slots?spaceIds=${spaceId}`, {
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

  // Test 61: List lock-slots filtered by floorId (hierarchical filter)
  if (createdResources.floors.length > 0 && createdResources.lockSlots.length > 0) {
    logTest('GET /api/v1/lock-slots - List LockSlots Filtered by Floor (Hierarchical)');
    try {
      const floorId = createdResources.floors[0];
      const response = await makeRequest('GET', `/api/v1/lock-slots?floorIds=${floorId}`, {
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

  // Test 62: List lock-slots filtered by zoneId (hierarchical filter)
  if (createdResources.zones.length > 0 && createdResources.lockSlots.length > 0) {
    logTest('GET /api/v1/lock-slots - List LockSlots Filtered by Zone (Hierarchical)');
    try {
      const zoneId = createdResources.zones[0];
      const response = await makeRequest('GET', `/api/v1/lock-slots?zoneIds=${zoneId}`, {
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

  // Test 63: List lock-slots with pagination
  logTest('GET /api/v1/lock-slots - List LockSlots with Pagination');
  try {
    const response = await makeRequest('GET', '/api/v1/lock-slots?page=1&limit=5', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass('LockSlots list with pagination retrieved successfully');
    } else {
      logFail('List lock-slots with pagination', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List lock-slots with pagination', error.message);
  }

  // ==========================================
  // SECTION 7: UPDATE OPERATIONS WITH RELATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Update Operations with Relations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 64: Update floor - Change zoneId
  if (createdResources.floors.length > 0 && createdResources.zones.length >= 2) {
    logTest('PUT /api/v1/floors/:id - Update Floor (Change Zone)');
    try {
      const floorId = createdResources.floors[0];
      const newZoneId = createdResources.zones[1];
      // Use a unique name to avoid conflicts
      const uniqueName = `Floor Zone Update ${Date.now()}`;
      const response = await makeRequest('PUT', `/api/v1/floors/${floorId}`, {
        headers: authHeaders,
        body: {
          zoneId: newZoneId,
          name: uniqueName,
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.zoneId === newZoneId) {
        logPass('Floor zone updated successfully');
      } else {
        logFail('Update floor zone', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update floor zone', error.message);
    }
  }

  // Test 65: Update space - Change floorId
  if (createdResources.spaces.length > 0 && createdResources.floors.length >= 2) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Change Floor)');
    try {
      const spaceId = createdResources.spaces[0];
      const newFloorId = createdResources.floors[createdResources.floors.length - 1];
      const response = await makeRequest('PUT', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
        body: {
          floorId: newFloorId,
        },
      });

      if (response.status === 200) {
        logPass('Space floor updated successfully');
      } else {
        logFail('Update space floor', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update space floor', error.message);
    }
  }

  // Test 66: Update space - Change type
  if (createdResources.spaces.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Change Type)');
    try {
      const spaceId = createdResources.spaces[0];
      const response = await makeRequest('PUT', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
        body: {
          type: 'commonArea',
        },
      });

      if (response.status === 200) {
        logPass('Space type updated successfully');
      } else {
        logFail('Update space type', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update space type', error.message);
    }
  }

  // Test 67: Update space - Change code
  if (createdResources.spaces.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Change Code)');
    try {
      const spaceId = createdResources.spaces[0];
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
        logFail('Update space code', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update space code', error.message);
    }
  }

  // Test 68: Update sub-space - Change spaceId
  if (createdResources.subSpaces.length > 0 && createdResources.spaces.length >= 2) {
    logTest('PUT /api/v1/sub-spaces/:id - Update SubSpace (Change Space)');
    try {
      const subSpaceId = createdResources.subSpaces[0];
      const newSpaceId = createdResources.spaces[createdResources.spaces.length - 1];
      const response = await makeRequest('PUT', `/api/v1/sub-spaces/${subSpaceId}`, {
        headers: authHeaders,
        body: {
          spaceId: newSpaceId,
        },
      });

      if (response.status === 200) {
        logPass('SubSpace space updated successfully');
      } else {
        logFail('Update sub-space space', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update sub-space space', error.message);
    }
  }

  // Test 69: Update sub-space - Change type
  if (createdResources.subSpaces.length > 0) {
    logTest('PUT /api/v1/sub-spaces/:id - Update SubSpace (Change Type)');
    try {
      const subSpaceId = createdResources.subSpaces[0];
      const response = await makeRequest('PUT', `/api/v1/sub-spaces/${subSpaceId}`, {
        headers: authHeaders,
        body: {
          type: 'complementary',
        },
      });

      if (response.status === 200) {
        logPass('SubSpace type updated successfully');
      } else {
        logFail('Update sub-space type', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update sub-space type', error.message);
    }
  }

  // Test 70: Update lock-slot - Change subSpaceId
  if (createdResources.lockSlots.length > 0 && createdResources.subSpaces.length >= 2) {
    logTest('PUT /api/v1/lock-slots/:id - Update LockSlot (Change SubSpace)');
    try {
      const lockSlotId = createdResources.lockSlots[0];
      const newSubSpaceId = createdResources.subSpaces[createdResources.subSpaces.length - 1];
      const response = await makeRequest('PUT', `/api/v1/lock-slots/${lockSlotId}`, {
        headers: authHeaders,
        body: {
          subSpaceId: newSubSpaceId,
        },
      });

      if (response.status === 200) {
        logPass('LockSlot subSpace updated successfully');
      } else {
        logFail('Update lock-slot subSpace', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update lock-slot subSpace', error.message);
    }
  }

  // ==========================================
  // SECTION 8: VALIDATION AND ERROR CASES
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Validation and Error Cases', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 71: Update floor - Invalid zoneId
  if (createdResources.floors.length > 0) {
    logTest('PUT /api/v1/floors/:id - Update Floor (Invalid ZoneId)');
    try {
      const response = await makeRequest('PUT', `/api/v1/floors/${createdResources.floors[0]}`, {
        headers: authHeaders,
        body: {
          zoneId: 999999,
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

  // Test 72: Update space - Invalid floorId
  if (createdResources.spaces.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Invalid FloorId)');
    try {
      const response = await makeRequest('PUT', `/api/v1/spaces/${createdResources.spaces[0]}`, {
        headers: authHeaders,
        body: {
          floorId: 999999,
        },
      });

      if (response.status === 400 || response.status === 404 || response.status === 422) {
        logPass('Fails when floorId is invalid');
      } else {
        logFail('Update space with invalid floorId', `Expected 400/404/422, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update space with invalid floorId', error.message);
    }
  }

  // Test 73: Update sub-space - Invalid spaceId
  if (createdResources.subSpaces.length > 0) {
    logTest('PUT /api/v1/sub-spaces/:id - Update SubSpace (Invalid SpaceId)');
    try {
      const response = await makeRequest('PUT', `/api/v1/sub-spaces/${createdResources.subSpaces[0]}`, {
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

  // Test 74: Update lock-slot - Invalid subSpaceId
  if (createdResources.lockSlots.length > 0) {
    logTest('PUT /api/v1/lock-slots/:id - Update LockSlot (Invalid SubSpaceId)');
    try {
      const response = await makeRequest('PUT', `/api/v1/lock-slots/${createdResources.lockSlots[0]}`, {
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

  // Test 75: Create sub-space - Duplicate DEFAULT type
  // Create a new space with a DEFAULT sub-space, then try to create another DEFAULT in the same space
  if (createdResources.floors.length > 0) {
    logTest('POST /api/v1/sub-spaces - Create SubSpace (Duplicate DEFAULT Conflict)');
    try {
      // Create a new space specifically for this test
      const floorId = createdResources.floors[0];
      const spaceResponse = await makeRequest('POST', '/api/v1/spaces', {
        headers: authHeaders,
        body: {
          floorId: floorId,
          type: 'room',
          code: (Date.now() + 9999) % 10000,
        },
      });

      if (spaceResponse.status !== 201 || !spaceResponse.body.data || !spaceResponse.body.data.id) {
        logFail('Create space for duplicate DEFAULT test', `Could not create space for test`);
        return;
      }

      const testSpaceId = spaceResponse.body.data.id;

      // Create first DEFAULT sub-space in this space
      const firstDefaultResponse = await makeRequest('POST', '/api/v1/sub-spaces', {
        headers: authHeaders,
        body: {
          spaceId: testSpaceId,
          type: 'default',
          name: `First Default ${Date.now()}`,
        },
      });

      if (firstDefaultResponse.status !== 201) {
        logFail('Create first DEFAULT sub-space', `Could not create first DEFAULT for test`);
        return;
      }

      // Now try to create a second DEFAULT in the same space - should fail with 409
      const response = await makeRequest('POST', '/api/v1/sub-spaces', {
        headers: authHeaders,
        body: {
          spaceId: testSpaceId,
          type: 'default',
          name: 'Another Default',
        },
      });

      if (response.status === 409) {
        logPass('Fails when trying to create duplicate DEFAULT sub-space (409 Conflict)');
      } else {
        logFail('Create duplicate DEFAULT sub-space', `Expected 409, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create duplicate DEFAULT sub-space', error.message);
    }
  }

  // Test 76: Update zone - Empty body
  if (createdResources.zones.length > 0) {
    logTest('PUT /api/v1/zones/:id - Update Zone (Empty Body)');
    try {
      const response = await makeRequest('PUT', `/api/v1/zones/${createdResources.zones[0]}`, {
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

  // Test 77: List with invalid pagination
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

  // Test 78: Get zone by invalid ID format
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
  // SECTION 9: LIST WITH DELETED ITEMS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] List with Deleted Items', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 79: List zones with includeDeleted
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

  // ==========================================
  // SECTION 10: SPACE-SPECIFIC FIELDS OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Space-Specific Fields Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 80: Create space with all boolean fields
  if (createdResources.floors.length > 0) {
    logTest('POST /api/v1/spaces - Create Space with Boolean Fields');
    try {
      const floorId = createdResources.floors[0];
      const response = await makeRequest('POST', '/api/v1/spaces', {
        headers: authHeaders,
        body: {
          floorId: floorId,
          type: 'room',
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
        } else {
          logFail('Create space with boolean fields', 'Boolean fields not set as expected');
        }
      } else {
        logFail('Create space with boolean fields', `Expected 201, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create space with boolean fields', error.message);
    }
  }

  // Test 81: Update space - Set isFavorite
  if (createdResources.spaces.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Set isFavorite)');
    try {
      const spaceId = createdResources.spaces[0];
      const response = await makeRequest('PUT', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
        body: {
          isFavorite: true,
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.isFavorite === true) {
        logPass('Space isFavorite updated successfully');
      } else {
        logFail('Update space isFavorite', `Expected 200 with isFavorite=true, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update space isFavorite', error.message);
    }
  }

  // Test 82: Update space - Set canBeReserved
  if (createdResources.spaces.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Set canBeReserved)');
    try {
      const spaceId = createdResources.spaces[0];
      const response = await makeRequest('PUT', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
        body: {
          canBeReserved: true,
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.canBeReserved === true) {
        logPass('Space canBeReserved updated successfully');
      } else {
        logFail('Update space canBeReserved', `Expected 200 with canBeReserved=true, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update space canBeReserved', error.message);
    }
  }

  // Test 83: Update space - Set isPrivate
  if (createdResources.spaces.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Set isPrivate)');
    try {
      const spaceId = createdResources.spaces[0];
      const response = await makeRequest('PUT', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
        body: {
          isPrivate: true,
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.isPrivate === true) {
        logPass('Space isPrivate updated successfully');
      } else {
        logFail('Update space isPrivate', `Expected 200 with isPrivate=true, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update space isPrivate', error.message);
    }
  }

  // Test 84: Update space - Set externalId
  if (createdResources.spaces.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Set externalId)');
    try {
      const spaceId = createdResources.spaces[0];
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
        logFail('Update space externalId', `Expected 200 with externalId=${externalId}, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update space externalId', error.message);
    }
  }

  // Test 85: Update space - Multiple fields at once
  if (createdResources.spaces.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Multiple Fields)');
    try {
      const spaceId = createdResources.spaces[0];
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
        logFail('Update space multiple fields', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update space multiple fields', error.message);
    }
  }

  // ==========================================
  // SECTION 11: ADVANCED FILTERING AND SORTING
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Advanced Filtering and Sorting', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 86: List spaces with multiple type filters
  logTest('GET /api/v1/spaces - List Spaces (Multiple Types Filter)');
  try {
    const response = await makeRequest('GET', '/api/v1/spaces?types=room&types=commonArea', {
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

  // Test 87: List spaces with sort
  logTest('GET /api/v1/spaces - List Spaces (With Sort)');
  try {
    // sort must be a field (id, createdAt, updatedAt), not asc/desc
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

  // Test 88: List spaces with combined filters (types + pagination)
  logTest('GET /api/v1/spaces - List Spaces (Combined Filters)');
  try {
    const response = await makeRequest('GET', '/api/v1/spaces?types=room&page=1&limit=5', {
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

  // Test 89: List zones with combined filters (ids + includeDeleted)
  logTest('GET /api/v1/zones - List Zones (Combined Filters)');
  try {
    if (createdResources.zones.length > 0) {
      const zoneIds = createdResources.zones.slice(0, 2).join(',');
      const response = await makeRequest('GET', `/api/v1/zones?ids=${zoneIds}&includeDeleted=false`, {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('Zones with combined filters retrieved successfully');
      } else {
        logFail('List zones with combined filters', `Expected 200, received ${response.status}`);
      }
    } else {
      logPass('Skipped: No zones available for combined filter test');
    }
  } catch (error) {
    logFail('List zones with combined filters', error.message);
  }

  // ==========================================
  // SECTION 12: VALIDATION EDGE CASES
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Validation Edge Cases', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 90: Create zone with empty name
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

  // Test 91: Create floor with empty name
  if (createdResources.zones.length > 0) {
    logTest('POST /api/v1/floors - Create Floor (Empty Name)');
    try {
      const response = await makeRequest('POST', '/api/v1/floors', {
        headers: authHeaders,
        body: {
          zoneId: createdResources.zones[0],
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
  }

  // Test 92: Update space with empty description (should be allowed)
  if (createdResources.spaces.length > 0) {
    logTest('PUT /api/v1/spaces/:id - Update Space (Empty Description)');
    try {
      const spaceId = createdResources.spaces[0];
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
        logFail('Update space with empty description', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update space with empty description', error.message);
    }
  }

  // Test 93: Create space with very long externalId
  if (createdResources.floors.length > 0) {
    logTest('POST /api/v1/spaces - Create Space (Very Long externalId)');
    try {
      const floorId = createdResources.floors[0];
      const longExternalId = 'A'.repeat(1000); // Very long string
      const response = await makeRequest('POST', '/api/v1/spaces', {
        headers: authHeaders,
        body: {
          floorId: floorId,
          type: 'room',
          code: (Date.now() + 3000) % 10000,
          externalId: longExternalId,
        },
      });

      // Should either succeed or fail with 400, depending on DB constraints
      if (response.status === 201 || response.status === 400) {
        logPass(`Handles very long externalId (${response.status === 201 ? 'accepted' : 'rejected'})`);
      } else {
        logFail('Create space with very long externalId', `Expected 201 or 400, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create space with very long externalId', error.message);
    }
  }

  // ==========================================
  // SECTION 13: DELETE OPERATIONS (Reverse order)
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Delete Operations (Cleanup)', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 94: Delete lock-slots
  if (createdResources.lockSlots.length > 0) {
    logTest('DELETE /api/v1/lock-slots/:id - Delete LockSlot');
    try {
      const lockSlotId = createdResources.lockSlots[0];
      const response = await makeRequest('DELETE', `/api/v1/lock-slots/${lockSlotId}`, {
        headers: authHeaders,
      });

      if (response.status === 200) {
        logPass(`LockSlot deleted successfully with ID: ${lockSlotId}`);
        createdResources.lockSlots.shift();
      } else {
        logFail('Delete lock-slot', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete lock-slot', error.message);
    }
  }

  // Test 95: Delete sub-spaces
  if (createdResources.subSpaces.length > 0) {
    logTest('DELETE /api/v1/sub-spaces/:id - Delete SubSpace');
    try {
      const subSpaceId = createdResources.subSpaces[0];
      const response = await makeRequest('DELETE', `/api/v1/sub-spaces/${subSpaceId}`, {
        headers: authHeaders,
      });

      if (response.status === 200) {
        logPass(`SubSpace deleted successfully with ID: ${subSpaceId}`);
        createdResources.subSpaces.shift();
      } else {
        logFail('Delete sub-space', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete sub-space', error.message);
    }
  }

  // Test 96: Delete spaces
  if (createdResources.spaces.length > 0) {
    logTest('DELETE /api/v1/spaces/:id - Delete Space');
    try {
      const spaceId = createdResources.spaces[0];
      const response = await makeRequest('DELETE', `/api/v1/spaces/${spaceId}`, {
        headers: authHeaders,
      });

      if (response.status === 200) {
        logPass(`Space deleted successfully with ID: ${spaceId}`);
        createdResources.spaces.shift();
      } else {
        logFail('Delete space', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete space', error.message);
    }
  }

  // Test 97: Delete floors
  if (createdResources.floors.length > 0) {
    logTest('DELETE /api/v1/floors/:id - Delete Floor');
    try {
      const floorId = createdResources.floors[0];
      const response = await makeRequest('DELETE', `/api/v1/floors/${floorId}`, {
        headers: authHeaders,
      });

      if (response.status === 200) {
        logPass(`Floor deleted successfully with ID: ${floorId}`);
        createdResources.floors.shift();
      } else {
        logFail('Delete floor', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete floor', error.message);
    }
  }

  // Test 98: Delete zones
  if (createdResources.zones.length > 0) {
    logTest('DELETE /api/v1/zones/:id - Delete Zone');
    try {
      const zoneId = createdResources.zones[0];
      const response = await makeRequest('DELETE', `/api/v1/zones/${zoneId}`, {
        headers: authHeaders,
      });

      if (response.status === 200) {
        logPass(`Zone deleted successfully with ID: ${zoneId}`);
        createdResources.zones.shift();
      } else {
        logFail('Delete zone', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete zone', error.message);
    }
  }

  // ==========================================
  // SECTION 14: AUTHENTICATION TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Authentication Tests', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 99: Create zone without token - Should fail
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

  // Test 100: Get zone without token - Should fail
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

  // Summary
  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SUMMARY] Test Summary', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');
  log(`[PASS] Passed: ${passed}`, 'green');
  log(`[FAIL] Failed: ${failed}`, failed > 0 ? 'red' : 'green');
  log(`[TOTAL] Total: ${passed + failed}`, 'blue');

  if (failures.length > 0) {
    log('\n[FAIL] Failed Tests:', 'red');
    failures.forEach((failure, index) => {
      log(`  ${index + 1}. ${failure.test}`, 'red');
      if (failure.error) {
        log(`     ${failure.error}`, 'yellow');
      }
    });
  }

  log('\n', 'reset');
  process.exit(failed > 0 ? 1 : 0);
}

// Run tests
runTests().catch((error) => {
  log(`\n[FATAL ERROR] ${error.message}`, 'red');
  process.exit(1);
});

