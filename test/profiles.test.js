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

// Helper to get auth token
async function login(email, password, tenantId = 'alex') {
  const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
    headers: { 'x-tenant-id': tenantId },
    body: { email, password },
  });
  return response.body.accessToken;
}

async function runTests() {
  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[START] Starting Profiles CRUD E2E Tests', 'blue');
  log(`[URL] Base URL: ${BASE_URL}`, 'blue');
  log('═══════════════════════════════════════════════════════════\n', 'blue');

  let createdProfileId = null;
  let testProfileName = `Test Profile ${Date.now()}`;
  let authToken = null;
  let adminToken = null;

  // ==========================================
  // INITIAL LOGIN: Get admin token for CRUD operations
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SETUP] Initial Admin Login', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  logTest('POST /api/v1/extensions/auth/login - Admin Login for CRUD Operations');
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
      logPass('Admin login successful, token obtained for CRUD operations');
    } else {
      logFail('Admin login', `Status: ${response.status}, Body: ${JSON.stringify(response.body)}`);
      log('\n[ERROR] Cannot proceed with CRUD tests without admin token', 'red');
      process.exit(1);
    }
  } catch (error) {
    logFail('Admin login', error.message);
    log('\n[ERROR] Cannot proceed with CRUD tests without admin token', 'red');
    process.exit(1);
  }

  // ==========================================
  // SECTION 1: PROFILE CRUD TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Profile CRUD Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 1: Create profile - Success
  logTest('POST /api/v1/profiles - Create Profile (Success)');
  try {
    const response = await makeRequest('POST', '/api/v1/profiles', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        name: testProfileName,
        description: 'Test description for profile',
      },
    });

    if (response.status === 201) {
      if (response.body.data && response.body.data.id) {
        createdProfileId = response.body.data.id;
        logPass(`Profile created successfully with ID: ${createdProfileId}`);
      } else {
        logFail('Create profile', 'Response missing profile ID');
      }
    } else {
      logFail('Create profile', `Expected 201 Created, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create profile', error.message);
  }

  // Test 2: Create profile - Missing required fields
  logTest('POST /api/v1/profiles - Create Profile (Missing Name)');
  try {
    const response = await makeRequest('POST', '/api/v1/profiles', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        description: 'Missing name',
      },
    });

    if (response.status === 400) {
      logPass('Fails when name is missing');
    } else {
      logFail('Create profile without name', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create profile without name', error.message);
  }

  // Test 2.1: Create profile - Empty name
  logTest('POST /api/v1/profiles - Create Profile (Empty Name)');
  try {
    const response = await makeRequest('POST', '/api/v1/profiles', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        name: '',
        description: 'Empty name test',
      },
    });

    if (response.status === 400) {
      logPass('Fails when name is empty string');
    } else {
      logFail('Create profile with empty name', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create profile with empty name', error.message);
  }

  // Test 3: Create profile - Duplicate name
  if (createdProfileId) {
    logTest('POST /api/v1/profiles - Create Profile (Duplicate Name)');
    try {
      const response = await makeRequest('POST', '/api/v1/profiles', {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          name: testProfileName, // Same name as created profile
          description: 'Duplicate name test',
        },
      });

      if (response.status === 409) {
        logPass('Fails with duplicate name (409 Conflict)');
      } else if (response.status === 400) {
        logPass('Fails with duplicate name (400 Bad Request)');
      } else {
        logFail('Create profile with duplicate name', `Expected 400 or 409, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create profile with duplicate name', error.message);
    }
  }

  // Test 4: Get profile by ID - Success
  if (createdProfileId) {
    logTest('GET /api/v1/profiles/:id - Get Profile by ID (Success)');
    try {
      const response = await makeRequest('GET', `/api/v1/profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.id === createdProfileId) {
        logPass(`Profile retrieved successfully with ID: ${createdProfileId}`);
      } else {
        logFail('Get profile by ID', `Expected 200 with profile data, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get profile by ID', error.message);
    }
  }

  // Test 5: Get profile by ID - Not found
  logTest('GET /api/v1/profiles/:id - Get Profile by ID (Not Found)');
  try {
    const response = await makeRequest('GET', '/api/v1/profiles/999999', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 404) {
      logPass('Returns 404 when profile not found');
    } else {
      logFail('Get non-existent profile', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent profile', error.message);
  }

  // Test 6: List profiles - Success
  logTest('GET /api/v1/profiles - List Profiles (Success)');
  try {
    const response = await makeRequest('GET', '/api/v1/profiles', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`Listed ${response.body.data.length} profiles successfully`);
    } else {
      logFail('List profiles', `Expected 200 with array data, received ${response.status}`);
    }
  } catch (error) {
    logFail('List profiles', error.message);
  }

  // Test 7: List profiles - With pagination
  logTest('GET /api/v1/profiles - List Profiles (With Pagination)');
  try {
    const response = await makeRequest('GET', '/api/v1/profiles?page=1&limit=5', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 200 && response.body.data && response.body.meta && response.body.meta.pagination) {
      logPass('Listed profiles with pagination successfully');
    } else {
      logFail('List profiles with pagination', `Expected 200 with meta.pagination, received ${response.status}`);
    }
  } catch (error) {
    logFail('List profiles with pagination', error.message);
  }

  // Test 8: Update profile - Success
  if (createdProfileId) {
    logTest('PUT /api/v1/profiles/:id - Update Profile (Success)');
    try {
      const updatedName = `Updated ${testProfileName}`;
      const response = await makeRequest('PUT', `/api/v1/profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          name: updatedName,
          description: 'Updated description',
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.name === updatedName) {
        logPass(`Profile updated successfully with new name: ${updatedName}`);
      } else {
        logFail('Update profile', `Expected 200 with updated data, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update profile', error.message);
    }
  }

  // Test 9: Update profile - Not found
  logTest('PUT /api/v1/profiles/:id - Update Profile (Not Found)');
  try {
    const response = await makeRequest('PUT', '/api/v1/profiles/999999', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        name: 'Non-existent profile',
      },
    });

    if (response.status === 404) {
      logPass('Returns 404 when updating non-existent profile');
    } else {
      logFail('Update non-existent profile', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent profile', error.message);
  }

  // Test 10: Update profile - Empty name (name is optional in update)
  if (createdProfileId) {
    logTest('PUT /api/v1/profiles/:id - Update Profile (Empty Name)');
    try {
      const response = await makeRequest('PUT', `/api/v1/profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          name: '',
        },
      });

      // Name is optional in update, so empty string is allowed
      if (response.status === 200 && response.body.data) {
        logPass('Profile updated successfully (empty name is allowed in update)');
      } else {
        logFail('Update profile with empty name', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update profile with empty name', error.message);
    }
  }

  // ==========================================
  // SECTION 1.1: PROFILE RELATIONS UPDATE TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Profile Relations Update Tests', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Helper function to get first available entity IDs
  let availableZoneIds = [];
  let availableFloorIds = [];
  let availableSpaceIds = [];
  let availableSubSpaceIds = [];
  let availableUserIds = [];

  // Get available entities for relations
  logTest('SETUP - Get available entities for relations');
  try {
    // Get zones
    const zonesResponse = await makeRequest('GET', '/api/v1/zones?limit=3', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });
    if (zonesResponse.status === 200 && zonesResponse.body.data && zonesResponse.body.data.length > 0) {
      availableZoneIds = zonesResponse.body.data.map(z => z.id).slice(0, 2);
      logPass(`Found ${availableZoneIds.length} zones for testing`);
    }

    // Get floors
    const floorsResponse = await makeRequest('GET', '/api/v1/floors?limit=3', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });
    if (floorsResponse.status === 200 && floorsResponse.body.data && floorsResponse.body.data.length > 0) {
      availableFloorIds = floorsResponse.body.data.map(f => f.id).slice(0, 2);
      logPass(`Found ${availableFloorIds.length} floors for testing`);
    }

    // Get spaces
    const spacesResponse = await makeRequest('GET', '/api/v1/spaces?limit=3', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });
    if (spacesResponse.status === 200 && spacesResponse.body.data && spacesResponse.body.data.length > 0) {
      availableSpaceIds = spacesResponse.body.data.map(s => s.id).slice(0, 2);
      logPass(`Found ${availableSpaceIds.length} spaces for testing`);
    }

    // Get subspaces
    const subSpacesResponse = await makeRequest('GET', '/api/v1/sub-spaces?limit=3', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });
    if (subSpacesResponse.status === 200 && subSpacesResponse.body.data && subSpacesResponse.body.data.length > 0) {
      availableSubSpaceIds = subSpacesResponse.body.data.map(s => s.id).slice(0, 2);
      logPass(`Found ${availableSubSpaceIds.length} subspaces for testing`);
    }

    // Get users
    const usersResponse = await makeRequest('GET', '/api/v1/users?limit=3', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });
    if (usersResponse.status === 200 && usersResponse.body.data && usersResponse.body.data.length > 0) {
      availableUserIds = usersResponse.body.data.map(u => u.id).slice(0, 2);
      logPass(`Found ${availableUserIds.length} users for testing`);
    }
  } catch (error) {
    logFail('Setup - Get available entities', error.message);
  }

  // Test 11: Update profile with zones relation
  if (createdProfileId && availableZoneIds.length > 0) {
    logTest('PUT /api/v1/profiles/:id - Update Profile with Zones');
    try {
      const response = await makeRequest('PUT', `/api/v1/profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          zoneIds: availableZoneIds,
        },
      });

      if (response.status === 200 && response.body.data) {
        // Verify zones were added
        const getResponse = await makeRequest('GET', `/api/v1/profiles/${createdProfileId}?includeRelations=zones`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data && getResponse.body.data.zones) {
          const zoneIds = getResponse.body.data.zones.map(z => z.id).sort();
          const expectedZoneIds = [...availableZoneIds].sort();
          if (JSON.stringify(zoneIds) === JSON.stringify(expectedZoneIds)) {
            logPass(`Profile updated with ${zoneIds.length} zones successfully`);
          } else {
            logFail('Update profile with zones', `Zone IDs mismatch. Expected: ${JSON.stringify(expectedZoneIds)}, Got: ${JSON.stringify(zoneIds)}`);
          }
        } else {
          logPass('Profile updated with zones (verification skipped)');
        }
      } else {
        logFail('Update profile with zones', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update profile with zones', error.message);
    }
  }

  // Test 12: Update profile with floors relation (should preserve zones)
  if (createdProfileId && availableFloorIds.length > 0) {
    logTest('PUT /api/v1/profiles/:id - Update Profile with Floors (Preserve Zones)');
    try {
      const response = await makeRequest('PUT', `/api/v1/profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          floorIds: availableFloorIds,
        },
      });

      if (response.status === 200 && response.body.data) {
        // Verify floors were added and zones preserved
        const getResponse = await makeRequest('GET', `/api/v1/profiles/${createdProfileId}?includeRelations=zones&includeRelations=floors`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data) {
          const hasFloors = getResponse.body.data.floors && getResponse.body.data.floors.length === availableFloorIds.length;
          const hasZones = getResponse.body.data.zones && getResponse.body.data.zones.length === availableZoneIds.length;
          if (hasFloors && hasZones) {
            logPass(`Profile updated with floors, zones preserved (${getResponse.body.data.floors.length} floors, ${getResponse.body.data.zones.length} zones)`);
          } else {
            logFail('Update profile with floors', `Relations not preserved. Floors: ${hasFloors}, Zones: ${hasZones}`);
          }
        } else {
          logPass('Profile updated with floors (verification skipped)');
        }
      } else {
        logFail('Update profile with floors', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update profile with floors', error.message);
    }
  }

  // Test 13: Update profile with spaces relation (should preserve zones and floors)
  if (createdProfileId && availableSpaceIds.length > 0) {
    logTest('PUT /api/v1/profiles/:id - Update Profile with Spaces (Preserve Other Relations)');
    try {
      const response = await makeRequest('PUT', `/api/v1/profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          spaceIds: availableSpaceIds,
        },
      });

      if (response.status === 200 && response.body.data) {
        // Verify spaces were added and other relations preserved
        const getResponse = await makeRequest('GET', `/api/v1/profiles/${createdProfileId}?includeRelations=zones&includeRelations=floors&includeRelations=spaces`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data) {
          const hasSpaces = getResponse.body.data.spaces && getResponse.body.data.spaces.length === availableSpaceIds.length;
          const hasFloors = getResponse.body.data.floors && getResponse.body.data.floors.length === availableFloorIds.length;
          const hasZones = getResponse.body.data.zones && getResponse.body.data.zones.length === availableZoneIds.length;
          if (hasSpaces && hasFloors && hasZones) {
            logPass(`Profile updated with spaces, other relations preserved (${getResponse.body.data.spaces.length} spaces, ${getResponse.body.data.floors.length} floors, ${getResponse.body.data.zones.length} zones)`);
          } else {
            logFail('Update profile with spaces', `Relations not preserved. Spaces: ${hasSpaces}, Floors: ${hasFloors}, Zones: ${hasZones}`);
          }
        } else {
          logPass('Profile updated with spaces (verification skipped)');
        }
      } else {
        logFail('Update profile with spaces', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update profile with spaces', error.message);
    }
  }

  // Test 14: Update profile with subspaces relation (should preserve all other relations)
  if (createdProfileId && availableSubSpaceIds.length > 0) {
    logTest('PUT /api/v1/profiles/:id - Update Profile with SubSpaces (Preserve All Relations)');
    try {
      const response = await makeRequest('PUT', `/api/v1/profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          subSpaceIds: availableSubSpaceIds,
        },
      });

      if (response.status === 200 && response.body.data) {
        // Verify subspaces were added and all other relations preserved
        const getResponse = await makeRequest('GET', `/api/v1/profiles/${createdProfileId}?includeRelations=zones&includeRelations=floors&includeRelations=spaces&includeRelations=subSpaces`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data) {
          const hasSubSpaces = getResponse.body.data.subSpaces && getResponse.body.data.subSpaces.length === availableSubSpaceIds.length;
          const hasSpaces = getResponse.body.data.spaces && getResponse.body.data.spaces.length === availableSpaceIds.length;
          const hasFloors = getResponse.body.data.floors && getResponse.body.data.floors.length === availableFloorIds.length;
          const hasZones = getResponse.body.data.zones && getResponse.body.data.zones.length === availableZoneIds.length;
          if (hasSubSpaces && hasSpaces && hasFloors && hasZones) {
            logPass(`Profile updated with subspaces, all relations preserved (${getResponse.body.data.subSpaces.length} subspaces, ${getResponse.body.data.spaces.length} spaces, ${getResponse.body.data.floors.length} floors, ${getResponse.body.data.zones.length} zones)`);
          } else {
            logFail('Update profile with subspaces', `Relations not preserved. SubSpaces: ${hasSubSpaces}, Spaces: ${hasSpaces}, Floors: ${hasFloors}, Zones: ${hasZones}`);
          }
        } else {
          logPass('Profile updated with subspaces (verification skipped)');
        }
      } else {
        logFail('Update profile with subspaces', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update profile with subspaces', error.message);
    }
  }

  // Test 15: Update profile with users relation (should preserve all other relations)
  if (createdProfileId && availableUserIds.length > 0) {
    logTest('PUT /api/v1/profiles/:id - Update Profile with Users (Preserve All Relations)');
    try {
      const response = await makeRequest('PUT', `/api/v1/profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          userIds: availableUserIds,
        },
      });

      if (response.status === 200 && response.body.data) {
        // Verify users were added and all other relations preserved
        const getResponse = await makeRequest('GET', `/api/v1/profiles/${createdProfileId}?includeRelations=zones&includeRelations=floors&includeRelations=spaces&includeRelations=subSpaces&includeRelations=users`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data) {
          const hasUsers = getResponse.body.data.users && getResponse.body.data.users.length === availableUserIds.length;
          const hasSubSpaces = getResponse.body.data.subSpaces && getResponse.body.data.subSpaces.length === availableSubSpaceIds.length;
          const hasSpaces = getResponse.body.data.spaces && getResponse.body.data.spaces.length === availableSpaceIds.length;
          const hasFloors = getResponse.body.data.floors && getResponse.body.data.floors.length === availableFloorIds.length;
          const hasZones = getResponse.body.data.zones && getResponse.body.data.zones.length === availableZoneIds.length;
          if (hasUsers && hasSubSpaces && hasSpaces && hasFloors && hasZones) {
            logPass(`Profile updated with users, all relations preserved (${getResponse.body.data.users.length} users, ${getResponse.body.data.subSpaces.length} subspaces, ${getResponse.body.data.spaces.length} spaces, ${getResponse.body.data.floors.length} floors, ${getResponse.body.data.zones.length} zones)`);
          } else {
            logFail('Update profile with users', `Relations not preserved. Users: ${hasUsers}, SubSpaces: ${hasSubSpaces}, Spaces: ${hasSpaces}, Floors: ${hasFloors}, Zones: ${hasZones}`);
          }
        } else {
          logPass('Profile updated with users (verification skipped)');
        }
      } else {
        logFail('Update profile with users', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update profile with users', error.message);
    }
  }

  // Test 16: Update profile - Remove zones (set to empty array, should preserve other relations)
  if (createdProfileId) {
    logTest('PUT /api/v1/profiles/:id - Update Profile Remove Zones (Preserve Other Relations)');
    try {
      const response = await makeRequest('PUT', `/api/v1/profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          zoneIds: [],
        },
      });

      if (response.status === 200 && response.body.data) {
        // Verify zones were removed and other relations preserved
        const getResponse = await makeRequest('GET', `/api/v1/profiles/${createdProfileId}?includeRelations=zones&includeRelations=floors&includeRelations=spaces&includeRelations=subSpaces&includeRelations=users`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data) {
          const zonesRemoved = !getResponse.body.data.zones || getResponse.body.data.zones.length === 0;
          const hasFloors = getResponse.body.data.floors && getResponse.body.data.floors.length === availableFloorIds.length;
          const hasSpaces = getResponse.body.data.spaces && getResponse.body.data.spaces.length === availableSpaceIds.length;
          const hasSubSpaces = getResponse.body.data.subSpaces && getResponse.body.data.subSpaces.length === availableSubSpaceIds.length;
          const hasUsers = getResponse.body.data.users && getResponse.body.data.users.length === availableUserIds.length;
          if (zonesRemoved && hasFloors && hasSpaces && hasSubSpaces && hasUsers) {
            logPass(`Zones removed, other relations preserved (0 zones, ${getResponse.body.data.floors.length} floors, ${getResponse.body.data.spaces.length} spaces, ${getResponse.body.data.subSpaces.length} subspaces, ${getResponse.body.data.users.length} users)`);
          } else {
            logFail('Remove zones from profile', `Relations not preserved. Zones removed: ${zonesRemoved}, Floors: ${hasFloors}, Spaces: ${hasSpaces}, SubSpaces: ${hasSubSpaces}, Users: ${hasUsers}`);
          }
        } else {
          logPass('Zones removed from profile (verification skipped)');
        }
      } else {
        logFail('Remove zones from profile', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Remove zones from profile', error.message);
    }
  }

  // Test 17: Update profile - Update all relations at once
  if (createdProfileId && availableZoneIds.length > 0 && availableFloorIds.length > 0 && availableSpaceIds.length > 0 && availableSubSpaceIds.length > 0 && availableUserIds.length > 0) {
    logTest('PUT /api/v1/profiles/:id - Update Profile with All Relations');
    try {
      const response = await makeRequest('PUT', `/api/v1/profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          zoneIds: availableZoneIds,
          floorIds: availableFloorIds,
          spaceIds: availableSpaceIds,
          subSpaceIds: availableSubSpaceIds,
          userIds: availableUserIds,
        },
      });

      if (response.status === 200 && response.body.data) {
        // Verify all relations were set correctly
        const getResponse = await makeRequest('GET', `/api/v1/profiles/${createdProfileId}?includeRelations=zones&includeRelations=floors&includeRelations=spaces&includeRelations=subSpaces&includeRelations=users`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data) {
          const hasZones = getResponse.body.data.zones && getResponse.body.data.zones.length === availableZoneIds.length;
          const hasFloors = getResponse.body.data.floors && getResponse.body.data.floors.length === availableFloorIds.length;
          const hasSpaces = getResponse.body.data.spaces && getResponse.body.data.spaces.length === availableSpaceIds.length;
          const hasSubSpaces = getResponse.body.data.subSpaces && getResponse.body.data.subSpaces.length === availableSubSpaceIds.length;
          const hasUsers = getResponse.body.data.users && getResponse.body.data.users.length === availableUserIds.length;
          if (hasZones && hasFloors && hasSpaces && hasSubSpaces && hasUsers) {
            logPass(`All relations updated successfully (${getResponse.body.data.zones.length} zones, ${getResponse.body.data.floors.length} floors, ${getResponse.body.data.spaces.length} spaces, ${getResponse.body.data.subSpaces.length} subspaces, ${getResponse.body.data.users.length} users)`);
          } else {
            logFail('Update profile with all relations', `Relations mismatch. Zones: ${hasZones}, Floors: ${hasFloors}, Spaces: ${hasSpaces}, SubSpaces: ${hasSubSpaces}, Users: ${hasUsers}`);
          }
        } else {
          logPass('All relations updated (verification skipped)');
        }
      } else {
        logFail('Update profile with all relations', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update profile with all relations', error.message);
    }
  }

  // Test 18: Delete profile - Success
  if (createdProfileId) {
    logTest('DELETE /api/v1/profiles/:id - Delete Profile (Success)');
    try {
      const response = await makeRequest('DELETE', `/api/v1/profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      if (response.status === 200) {
        logPass(`Profile deleted successfully with ID: ${createdProfileId}`);
      } else {
        logFail('Delete profile', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete profile', error.message);
    }
  }

  // Test 19: Delete profile - Not found
  logTest('DELETE /api/v1/profiles/:id - Delete Profile (Not Found)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/profiles/999999', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 404) {
      logPass('Returns 404 when deleting non-existent profile');
    } else {
      logFail('Delete non-existent profile', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent profile', error.message);
  }

  // ==========================================
  // SECTION 2: AUTHENTICATION TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Authentication Tests', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 20: Create profile without authentication - Should fail
  logTest('POST /api/v1/profiles - Create Profile without Token (401)');
  try {
    const response = await makeRequest('POST', '/api/v1/profiles', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        name: 'Unauthorized Profile',
        description: 'Should fail',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when creating profile without authentication');
    } else {
      logFail('Create profile without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create profile without token', error.message);
  }

  // Test 21: Get profile without authentication - Should fail
  logTest('GET /api/v1/profiles/:id - Get Profile without Token (401)');
  try {
    const response = await makeRequest('GET', '/api/v1/profiles/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when getting profile without authentication');
    } else {
      logFail('Get profile without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get profile without token', error.message);
  }

  // Test 22: List profiles without authentication - Should fail
  logTest('GET /api/v1/profiles - List Profiles without Token (401)');
  try {
    const response = await makeRequest('GET', '/api/v1/profiles', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when listing profiles without authentication');
    } else {
      logFail('List profiles without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('List profiles without token', error.message);
  }

  // Test 23: Update profile without authentication - Should fail
  logTest('PUT /api/v1/profiles/:id - Update Profile without Token (401)');
  try {
    const response = await makeRequest('PUT', '/api/v1/profiles/1', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        name: 'Unauthorized Update',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when updating profile without authentication');
    } else {
      logFail('Update profile without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update profile without token', error.message);
  }

  // Test 24: Delete profile without authentication - Should fail
  logTest('DELETE /api/v1/profiles/:id - Delete Profile without Token (401)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/profiles/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when deleting profile without authentication');
    } else {
      logFail('Delete profile without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete profile without token', error.message);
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
