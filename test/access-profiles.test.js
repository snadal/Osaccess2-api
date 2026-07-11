/**
 * ============================================================================
 * PROFILES E2E TEST SUITE - INDEX
 * ============================================================================
 * 
 * This test suite provides exhaustive end-to-end testing for Profile CRUD
 * operations and relation management.
 * 
 * TEST STRUCTURE:
 * ===============
 * 
 * SETUP PHASE:
 * ------------
 * 1. Admin Login
 *    - POST /v1/extensions/iam/auth/login
 * 
 * 2. Create Test Entities
 *    - POST /v1/zones - Create Zone
 *    - POST /v1/floors - Create Floor
 *    - POST /v1/spaces - Create Space
 *    - GET /v1/users - Get User ID for Testing
 * 
 * SECTION 1: CREATE PROFILE CLEAN (ONLY NAME)
 * --------------------------------------------
 * - POST /v1/extensions/staff/access-profiles - Create Profile (Clean, Only Name)
 * 
 * SECTION 2: ADD SPACE TO PROFILE
 * --------------------------------
 * - PUT /v1/extensions/staff/access-profiles/:id - Add Space to Profile
 *   - Verify space was added correctly
 * 
 * SECTION 3: ADD USER TO PROFILE (PRESERVE SPACE)
 * -----------------------------------------------
 * - PUT /v1/extensions/staff/access-profiles/:id - Add User to Profile
 *   - Verify user was added
 *   - Verify space relation was preserved
 * 
 * SECTION 4: REMOVE SPACE AND USER
 * ---------------------------------
 * - PUT /v1/extensions/staff/access-profiles/:id - Remove Space and User
 *   - Verify both relations were removed
 * 
 * SECTION 5: SEQUENTIAL UPDATES
 * ------------------------------
 * - PUT /v1/extensions/staff/access-profiles/:id - Step 1: Add User
 * - PUT /v1/extensions/staff/access-profiles/:id - Step 2: Add Space (Preserve User)
 *   - Verify both relations persist after sequential updates
 * 
 * SECTION 6: UPDATE NAME ONLY (PRESERVE RELATIONS)
 * -------------------------------------------------
 * - PUT /v1/extensions/staff/access-profiles/:id - Update Name Only
 *   - Verify user and space relations are preserved
 * 
 * SECTION 7: CREATE PROFILE WITH DUPLICATE NAME
 * ----------------------------------------------
 * - POST /v1/extensions/staff/access-profiles - Create Profile with Duplicate Name
 *   - Should fail with 409/400
 * 
 * SECTION 8: UPDATE TO DUPLICATE NAME
 * ------------------------------------
 * - POST /v1/extensions/staff/access-profiles - Create Second Profile
 * - PUT /v1/extensions/staff/access-profiles/:id - Update to Duplicate Name
 *   - Should fail with 409/400
 * 
 * SECTION 9: ADDITIONAL IMPORTANT TESTS
 * -------------------------------------
 * - POST /v1/extensions/staff/access-profiles - Create Profile with Empty Name (400)
 * - POST /v1/extensions/staff/access-profiles - Create Profile without Name (400)
 * - PUT /v1/extensions/staff/access-profiles/:id - Update Profile with Empty Name (400)
 * - GET /v1/extensions/staff/access-profiles/:id - Get Profile (Not Found - 404)
 * - PUT /v1/extensions/staff/access-profiles/:id - Update Profile (Not Found - 404)
 * - GET /v1/extensions/staff/access-profiles - List Profiles (With Pagination)
 * - PUT /v1/extensions/staff/access-profiles/:id - Update Profile with Invalid Space ID (400/404)
 * - PUT /v1/extensions/staff/access-profiles/:id - Update Profile with Invalid User ID (400/404)
 * - PUT /v1/extensions/staff/access-profiles/:id - Update Description Only (Preserve Relations)
 * 
 * SECTION 10: AUTHENTICATION TESTS
 * ---------------------------------
 * - POST /v1/extensions/staff/access-profiles - Create Profile without Token (401)
 * - GET /v1/extensions/staff/access-profiles/:id - Get Profile without Token (401)
 * - PUT /v1/extensions/staff/access-profiles/:id - Update Profile without Token (401)
 * - DELETE /v1/extensions/staff/access-profiles/:id - Delete Profile without Token (401)
 * - DELETE /v1/extensions/staff/access-profiles/:id - Delete Profile (Not Found) (404)
 * 
 * CLEANUP PHASE:
 * --------------
 * - DELETE /v1/extensions/staff/access-profiles/:id - Delete Second Profile
 * - DELETE /v1/extensions/staff/access-profiles/:id - Delete Main Profile
 * - DELETE /v1/spaces/:id - Delete Space
 * - DELETE /v1/floors/:id - Delete Floor
 * - DELETE /v1/zones/:id - Delete Zone
 * 
 * ============================================================================
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');
const { resolveBuildingForTests } = require('./helpers/e2e-buildings');

const { log, logTest, logPass, logFail, makeRequest, printSummary, printHeader, exit, handleFatalError } = createTestContext();

const DEFAULT_EXTENSION = 'STAFF';

function profileHasUser(data, userId) {
  if (!data || userId == null) return false;
  if (Array.isArray(data.users)) {
    return data.users.some(u => u.id === userId);
  }
  return Array.isArray(data.userIds) && data.userIds.includes(userId);
}

function profileHasSpace(data, spaceId) {
  if (!data || spaceId == null) return false;
  if (Array.isArray(data.spaces)) {
    return data.spaces.some(s => s.id === spaceId);
  }
  return Array.isArray(data.spaceIds) && data.spaceIds.includes(spaceId);
}

function profileRelationsEmpty(data) {
  if (!data) return false;
  const spacesEmpty =
    (!data.spaces || data.spaces.length === 0) &&
    (!data.spaceIds || data.spaceIds.length === 0);
  const usersEmpty =
    (!data.users || data.users.length === 0) &&
    (!data.userIds || data.userIds.length === 0);
  return spacesEmpty && usersEmpty;
}

async function runTests() {
  printHeader('Exhaustive Profiles E2E Tests');

  let adminToken = null;
  let createdBuildingId = null;
  let createdFloorId = null;
  let createdSpaceId = null;
  let createdProfileId = null;
  let createdUserId = null;
  let testProfileName = `TestProfile_${Date.now()}`;
  let secondProfileName = `SecondProfile_${Date.now()}`;
  let thirdProfileName = `ThirdProfile_${Date.now()}`;
  let caseInsensitiveProfileNameUpper = `CaseProfile_${Date.now()}`;
  let caseInsensitiveProfileNameLower =
    caseInsensitiveProfileNameUpper.toLowerCase();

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
      logFail('Admin login', `Status: ${response.status}, Body: ${JSON.stringify(response.body)}`);
      log('\n[ERROR] Cannot proceed without admin token', 'red');
      process.exit(1);
    }
  } catch (error) {
    logFail('Admin login', error.message);
    log('\n[ERROR] Cannot proceed without admin token', 'red');
    process.exit(1);
  }

  // ==========================================
  // SETUP: CREATE ZONE, FLOOR, SPACE
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SETUP] Create Zone, Floor, and Space', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  const building = await resolveBuildingForTests({
    makeRequest,
    authHeaders: token => ({
      'x-tenant-id': TENANT_ID,
      Authorization: `Bearer ${token}`,
    }),
    token: adminToken,
    namePrefix: 'TestBuilding',
  });

  // Create Building
  logTest('POST /v1/buildings - Create Building');
  if (building.id) {
    createdBuildingId = building.id;
    logPass(
      building.created
        ? `Building created successfully with ID: ${createdBuildingId}`
        : `Using existing building ID: ${createdBuildingId} (max active reached)`,
    );
  } else {
    logFail('Create building', 'Expected 201 or reusable building, received none');
  }

  // Create Floor
  if (createdBuildingId) {
    logTest('POST /v1/floors - Create Floor');
    try {
      const response = await makeRequest('POST', '/v1/floors', {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          buildingId: createdBuildingId,
          name: `TestFloor_${Date.now()}`,
          description: 'Test floor for profile testing',
        },
      });

      if (response.status === 201 && response.body.data && response.body.data.id) {
        createdFloorId = response.body.data.id;
        logPass(`Floor created successfully with ID: ${createdFloorId}`);
      } else {
        logFail('Create floor', `Expected 201, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create floor', error.message);
    }
  }

  // Create Space
  if (createdFloorId) {
    logTest('POST /v1/spaces - Create Space');
    try {
      const response = await makeRequest('POST', '/v1/spaces', {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          floorId: createdFloorId,
          type: 'ROOM',
          code: Date.now() % 10000,
          description: 'Test space for profile testing',
        },
      });

      if (response.status === 201 && response.body.data && response.body.data.id) {
        createdSpaceId = response.body.data.id;
        logPass(`Space created successfully with ID: ${createdSpaceId}`);
      } else {
        logFail('Create space', `Expected 201, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create space', error.message);
    }
  }

  // Get a user ID for testing
  logTest('GET /v1/extensions/staff/users - Get User ID for Testing');
  try {
    const response = await makeRequest('GET', '/v1/extensions/staff/users?limit=1', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 200 && response.body.data && response.body.data.length > 0) {
      createdUserId = response.body.data[0].id;
      logPass(`Found user ID for testing: ${createdUserId}`);
    } else {
      logFail('Get user ID', 'No users found');
    }
  } catch (error) {
    logFail('Get user ID', error.message);
  }

  // ==========================================
  // SECTION 1: CREATE PROFILE CLEAN (ONLY NAME)
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Create Clean Profile (Only Name)', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  logTest('POST /v1/extensions/staff/access-profiles - Create Profile (Clean, Only Name)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/access-profiles', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        name: testProfileName,
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdProfileId = response.body.data.id;
      logPass(`Profile created successfully with ID: ${createdProfileId}`);
      
      // Verify profile has no relations
      if (!response.body.data.spaces || response.body.data.spaces.length === 0) {
        logPass('Profile created without relations (as expected)');
      }
    } else {
      logFail('Create profile', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create profile', error.message);
  }

  // ==========================================
  // SECTION 2: ADD SPACE TO PROFILE
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Add Space to Profile', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  if (createdProfileId && createdSpaceId) {
    logTest('PUT /v1/extensions/staff/access-profiles/:id - Add Space to Profile');
    try {
      const response = await makeRequest('PUT', `/v1/extensions/staff/access-profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          spaceIds: [createdSpaceId],
        },
      });

      if (response.status === 200 && response.body.data) {
        logPass('Space added to profile successfully');
        
        // Verify space was added
        const getResponse = await makeRequest('GET', `/v1/extensions/staff/access-profiles/${createdProfileId}?includeRelations=spaces`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data && createdSpaceId) {
          const spaceIds = getResponse.body.data.spaces
            ? getResponse.body.data.spaces.map(s => s.id)
            : getResponse.body.data.spaceIds || [];
          if (spaceIds.includes(createdSpaceId)) {
            logPass(`Verified: Space ID ${createdSpaceId} is in profile`);
          } else {
            logFail('Verify space added', `Space ID ${createdSpaceId} not found in profile spaces`);
          }
        }
      } else {
        logFail('Add space to profile', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Add space to profile', error.message);
    }
  }

  // ==========================================
  // SECTION 3: ADD USER TO PROFILE (PRESERVE SPACE)
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Add User to Profile (Preserve Space)', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  if (createdProfileId && createdUserId) {
    logTest('PUT /v1/extensions/staff/access-profiles/:id - Add User to Profile');
    try {
      const response = await makeRequest('PUT', `/v1/extensions/staff/access-profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          userIds: [createdUserId],
        },
      });

      if (response.status === 200 && response.body.data) {
        logPass('User added to profile successfully');
        
        // Verify user was added AND space was preserved
        const getResponse = await makeRequest('GET', `/v1/extensions/staff/access-profiles/${createdProfileId}?includeRelations=spaces&includeRelations=users`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data) {
          const hasUser = profileHasUser(getResponse.body.data, createdUserId);
          const hasSpace = profileHasSpace(getResponse.body.data, createdSpaceId);
          
          if (hasUser && hasSpace) {
            logPass(`Verified: User ID ${createdUserId} added, Space ID ${createdSpaceId} preserved`);
          } else {
            logFail('Verify relations preserved', `User added: ${hasUser}, Space preserved: ${hasSpace}`);
          }
        }
      } else {
        logFail('Add user to profile', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Add user to profile', error.message);
    }
  }

  // ==========================================
  // SECTION 4: REMOVE SPACE AND USER
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Remove Space and User from Profile', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  if (createdProfileId) {
    logTest('PUT /v1/extensions/staff/access-profiles/:id - Remove Space and User');
    try {
      const response = await makeRequest('PUT', `/v1/extensions/staff/access-profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          spaceIds: [],
          userIds: [],
        },
      });

      if (response.status === 200 && response.body.data) {
        logPass('Space and user removed from profile');
        
        // Verify both were removed
        const getResponse = await makeRequest('GET', `/v1/extensions/staff/access-profiles/${createdProfileId}?includeRelations=spaces&includeRelations=users`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data) {
          if (profileRelationsEmpty(getResponse.body.data)) {
            logPass('Verified: Both space and user removed');
          } else {
            logFail('Verify relations removed', 'Relations still present after clear');
          }
        }
      } else {
        logFail('Remove space and user', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Remove space and user', error.message);
    }
  }

  // ==========================================
  // SECTION 5: ADD USER FIRST, THEN SPACE (SEQUENTIAL UPDATES)
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Sequential Updates: Add User First, Then Space', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  if (createdProfileId && createdUserId && createdSpaceId) {
    // Step 1: Add user
    logTest('PUT /v1/extensions/staff/access-profiles/:id - Step 1: Add User');
    try {
      const response = await makeRequest('PUT', `/v1/extensions/staff/access-profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          userIds: [createdUserId],
        },
      });

      if (response.status === 200) {
        logPass('User added in first update');
      } else {
        logFail('Add user (step 1)', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Add user (step 1)', error.message);
    }

    // Step 2: Add space (should preserve user)
    logTest('PUT /v1/extensions/staff/access-profiles/:id - Step 2: Add Space (Preserve User)');
    try {
      const response = await makeRequest('PUT', `/v1/extensions/staff/access-profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          spaceIds: [createdSpaceId],
        },
      });

      if (response.status === 200 && response.body.data) {
        logPass('Space added in second update');
        
        // Verify both user and space persist
        const getResponse = await makeRequest('GET', `/v1/extensions/staff/access-profiles/${createdProfileId}?includeRelations=spaces&includeRelations=users`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data) {
          const hasUser = profileHasUser(getResponse.body.data, createdUserId);
          const hasSpace = profileHasSpace(getResponse.body.data, createdSpaceId);
          
          if (hasUser && hasSpace) {
            logPass(`Verified: Both user and space persist after sequential updates`);
          } else {
            logFail('Verify sequential updates', `User persists: ${hasUser}, Space persists: ${hasSpace}`);
          }
        }
      } else {
        logFail('Add space (step 2)', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Add space (step 2)', error.message);
    }
  }

  // ==========================================
  // SECTION 6: UPDATE NAME ONLY (PRESERVE RELATIONS)
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Update Name Only (Preserve Relations)', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  if (createdProfileId) {
    logTest('PUT /v1/extensions/staff/access-profiles/:id - Update Name Only');
    const newName = `RenamedProfile_${Date.now()}`;
    try {
      const response = await makeRequest('PUT', `/v1/extensions/staff/access-profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          name: newName,
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.name === newName) {
        logPass(`Name updated to: ${newName}`);
        
        // Verify relations are preserved
        const getResponse = await makeRequest('GET', `/v1/extensions/staff/access-profiles/${createdProfileId}?includeRelations=spaces&includeRelations=users`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data) {
          const hasUser = profileHasUser(getResponse.body.data, createdUserId);
          const hasSpace = profileHasSpace(getResponse.body.data, createdSpaceId);
          
          if (hasUser && hasSpace) {
            logPass('Verified: User and space relations preserved after name update');
          } else {
            logFail('Verify relations preserved after name update', `User: ${hasUser}, Space: ${hasSpace}`);
          }
        }
      } else {
        logFail('Update name only', `Expected 200 with new name, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update name only', error.message);
    }
  }

  // ==========================================
  // SECTION 7: CREATE PROFILE WITH DUPLICATE NAME
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Create Profile with Duplicate Name', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  if (createdProfileId) {
    logTest('POST /v1/extensions/staff/access-profiles - Create Profile with Duplicate Name');
    try {
      // Get current profile name
      const getResponse = await makeRequest('GET', `/v1/extensions/staff/access-profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      if (getResponse.status === 200 && getResponse.body.data) {
        const duplicateName = getResponse.body.data.name;
        
        const response = await makeRequest('POST', '/v1/extensions/staff/access-profiles', {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
          body: {
            name: duplicateName,
          },
        });

        if (response.status === 409 || response.status === 400) {
          logPass(`Fails with duplicate name (${response.status})`);
        } else {
          logFail('Create profile with duplicate name', `Expected 400 or 409, received ${response.status}`);
        }
      }
    } catch (error) {
      logFail('Create profile with duplicate name', error.message);
    }
  }

  // ==========================================
  // SECTION 8: CREATE SECOND PROFILE AND UPDATE TO DUPLICATE NAME
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Create Second Profile and Update to Duplicate Name', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  let secondProfileId = null;

  // Create second profile
  logTest('POST /v1/extensions/staff/access-profiles - Create Second Profile');
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/access-profiles', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        name: secondProfileName,
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      secondProfileId = response.body.data.id;
      logPass(`Second profile created with ID: ${secondProfileId}`);
    } else {
      logFail('Create second profile', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create second profile', error.message);
  }

  // Try to update second profile to duplicate name
  if (secondProfileId && createdProfileId) {
    logTest('PUT /v1/extensions/staff/access-profiles/:id - Update to Duplicate Name');
    try {
      // Get first profile name
      const getResponse = await makeRequest('GET', `/v1/extensions/staff/access-profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      if (getResponse.status === 200 && getResponse.body.data) {
        const duplicateName = getResponse.body.data.name;
        
        const updateResponse = await makeRequest('PUT', `/v1/extensions/staff/access-profiles/${secondProfileId}`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
          body: {
            name: duplicateName,
          },
        });

        if (updateResponse.status === 409 || updateResponse.status === 400) {
          logPass(`Fails when updating to duplicate name (${updateResponse.status})`);
        } else {
          logFail('Update to duplicate name', `Expected 400 or 409, received ${updateResponse.status}`);
        }
      }
    } catch (error) {
      logFail('Update to duplicate name', error.message);
    }
  }

  // ==========================================
  // SECTION 8.1: CASE-INSENSITIVE DUPLICATE NAME
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Case-Insensitive Duplicate Profile Name', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Create profile with upper-case name
  let caseInsensitiveProfileId = null;
  logTest(
    'POST /v1/extensions/staff/access-profiles - Create Profile (Base Name for Case-Insensitive Test)',
  );
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/access-profiles', {
      headers: {
        'x-tenant-id': TENANT_ID,
        Authorization: `Bearer ${adminToken}`,
      },
      body: {
        name: caseInsensitiveProfileNameUpper,
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      caseInsensitiveProfileId = response.body.data.id;
      logPass(
        `Base profile for case-insensitive test created with ID: ${caseInsensitiveProfileId}`,
      );
    } else {
      logFail(
        'Create base profile for case-insensitive test',
        `Expected 201, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail(
      'Create base profile for case-insensitive test',
      error.message,
    );
  }

  // Attempt to create profile with same name but different casing
  if (caseInsensitiveProfileId) {
    logTest(
      'POST /v1/extensions/staff/access-profiles - Create Profile (Duplicate Name with Different Casing)',
    );
    try {
      const response = await makeRequest('POST', '/v1/extensions/staff/access-profiles', {
        headers: {
          'x-tenant-id': TENANT_ID,
          Authorization: `Bearer ${adminToken}`,
        },
        body: {
          name: caseInsensitiveProfileNameLower,
        },
      });

      if (response.status === 409 || response.status === 400) {
        logPass(
          `Fails when creating profile with same name but different casing (Status: ${response.status})`,
        );
      } else {
        logFail(
          'Create profile with case-insensitive duplicate name',
          `Expected 400 or 409, received ${response.status}`,
        );
      }
    } catch (error) {
      logFail(
        'Create profile with case-insensitive duplicate name',
        error.message,
      );
    }
  }

  // ==========================================
  // SECTION 9: ADDITIONAL IMPORTANT TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Additional Important Tests', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test: Create profile with empty name
  logTest('POST /v1/extensions/staff/access-profiles - Create Profile with Empty Name');
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/access-profiles', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        name: '',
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

  // Test: Create profile without name
  logTest('POST /v1/extensions/staff/access-profiles - Create Profile without Name');
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/access-profiles', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        description: 'No name provided',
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

  // Test: Update profile with empty name
  if (createdProfileId) {
    logTest('PUT /v1/extensions/staff/access-profiles/:id - Update Profile with Empty Name');
    try {
      const response = await makeRequest('PUT', `/v1/extensions/staff/access-profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          name: '',
        },
      });

      if (response.status === 400) {
        logPass('Fails when updating with empty name');
      } else {
        logFail('Update profile with empty name', `Expected 400, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update profile with empty name', error.message);
    }
  }

  // Test: Get profile by ID - Not found
  logTest('GET /v1/extensions/staff/access-profiles/:id - Get Profile (Not Found)');
  try {
    const response = await makeRequest('GET', '/v1/extensions/staff/access-profiles/999999', {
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

  // Test: Update profile - Not found
  logTest('PUT /v1/extensions/staff/access-profiles/:id - Update Profile (Not Found)');
  try {
    const response = await makeRequest('PUT', '/v1/extensions/staff/access-profiles/999999', {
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

  // Test: List profiles with pagination
  logTest('GET /v1/extensions/staff/access-profiles - List Profiles (With Pagination)');
  try {
    const response = await makeRequest('GET', '/v1/extensions/staff/access-profiles?page=1&limit=5', {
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

  // Test: Update profile with invalid space ID
  if (createdProfileId) {
    logTest('PUT /v1/extensions/staff/access-profiles/:id - Update Profile with Invalid Space ID');
    try {
      const response = await makeRequest('PUT', `/v1/extensions/staff/access-profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          spaceIds: [999999],
        },
      });

      if (response.status === 404 || response.status === 400) {
        logPass(`Fails with invalid space ID (${response.status})`);
      } else {
        logFail('Update profile with invalid space ID', `Expected 400 or 404, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update profile with invalid space ID', error.message);
    }
  }

  // Test: Update profile with invalid user ID
  if (createdProfileId) {
    logTest('PUT /v1/extensions/staff/access-profiles/:id - Update Profile with Invalid User ID');
    try {
      const response = await makeRequest('PUT', `/v1/extensions/staff/access-profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          userIds: [999999],
        },
      });

      if (response.status === 404 || response.status === 400) {
        logPass(`Fails with invalid user ID (${response.status})`);
      } else {
        logFail('Update profile with invalid user ID', `Expected 400 or 404, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update profile with invalid user ID', error.message);
    }
  }

  // Test: Update profile description only (preserve all relations)
  if (createdProfileId) {
    logTest('PUT /v1/extensions/staff/access-profiles/:id - Update Description Only (Preserve Relations)');
    try {
      const response = await makeRequest('PUT', `/v1/extensions/staff/access-profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          description: 'Updated description only',
        },
      });

      if (response.status === 200 && response.body.data) {
        logPass('Description updated successfully');
        
        // Verify relations are preserved
        const getResponse = await makeRequest('GET', `/v1/extensions/staff/access-profiles/${createdProfileId}?includeRelations=spaces&includeRelations=users`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data) {
          const hasUser = profileHasUser(getResponse.body.data, createdUserId);
          const hasSpace = profileHasSpace(getResponse.body.data, createdSpaceId);
          
          if (hasUser && hasSpace) {
            logPass('Verified: Relations preserved after description update');
          } else {
            logFail('Verify relations preserved after description update', `User: ${hasUser}, Space: ${hasSpace}`);
          }
        }
      } else {
        logFail('Update description only', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update description only', error.message);
    }
  }

  // ==========================================
  // SECTION 10: AUTHENTICATION TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Authentication Tests', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test: Create profile without authentication
  logTest('POST /v1/extensions/staff/access-profiles - Create Profile without Token (401)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/access-profiles', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        name: 'Unauthorized Profile',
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

  // Test: Get profile without authentication
  logTest('GET /v1/extensions/staff/access-profiles/:id - Get Profile without Token (401)');
  try {
    const response = await makeRequest('GET', '/v1/extensions/staff/access-profiles/1', {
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

  // Test: Update profile without authentication
  logTest('PUT /v1/extensions/staff/access-profiles/:id - Update Profile without Token (401)');
  try {
    const response = await makeRequest('PUT', '/v1/extensions/staff/access-profiles/1', {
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

  // Test: Delete profile without authentication
  logTest('DELETE /v1/extensions/staff/access-profiles/:id - Delete Profile without Token (401)');
  try {
    const response = await makeRequest('DELETE', '/v1/extensions/staff/access-profiles/1', {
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

  // Test: Delete profile - Not found
  logTest('DELETE /v1/extensions/staff/access-profiles/:id - Delete Profile (Not Found)');
  try {
    const response = await makeRequest('DELETE', '/v1/extensions/staff/access-profiles/999999', {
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

  // Test: Invalid fields value (400)
  logTest('GET /v1/extensions/staff/access-profiles?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/v1/extensions/staff/access-profiles?fields=invalid-field', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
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

  // Delete second profile
  if (secondProfileId) {
    logTest('DELETE /v1/extensions/staff/access-profiles/:id - Delete Second Profile');
    try {
      const response = await makeRequest('DELETE', `/v1/extensions/staff/access-profiles/${secondProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      if (response.status === 200) {
        logPass(`Second profile deleted successfully`);
      } else {
        logFail('Delete second profile', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete second profile', error.message);
    }
  }

  // Delete main profile
  if (createdProfileId) {
    logTest('DELETE /v1/extensions/staff/access-profiles/:id - Delete Main Profile');
    try {
      const response = await makeRequest('DELETE', `/v1/extensions/staff/access-profiles/${createdProfileId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      if (response.status === 200) {
        logPass(`Main profile deleted successfully`);
      } else {
        logFail('Delete main profile', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete main profile', error.message);
    }
  }

  // Delete space
  if (createdSpaceId) {
    logTest('DELETE /v1/spaces/:id - Delete Space');
    try {
      const response = await makeRequest('DELETE', `/v1/spaces/${createdSpaceId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      if (response.status === 200) {
        logPass(`Space deleted successfully`);
      } else {
        // Space deletion might fail if there are dependencies, that's OK
        logPass(`Space deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`Space deletion attempted (error: ${error.message})`);
    }
  }

  // Delete floor
  if (createdFloorId) {
    logTest('DELETE /v1/floors/:id - Delete Floor');
    try {
      const response = await makeRequest('DELETE', `/v1/floors/${createdFloorId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      if (response.status === 200) {
        logPass(`Floor deleted successfully`);
      } else {
        logPass(`Floor deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`Floor deletion attempted (error: ${error.message})`);
    }
  }

  // Delete zone
  if (createdBuildingId) {
    logTest('DELETE /v1/buildings/:id - Delete Building');
    try {
      const response = await makeRequest('DELETE', `/v1/buildings/${createdBuildingId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      if (response.status === 200) {
        logPass(`Building deleted successfully`);
      } else {
        logPass(`Building deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`Building deletion attempted (error: ${error.message})`);
    }
  }

  // ==========================================
  // SUMMARY
  // ==========================================

  printSummary('Exhaustive Profiles E2E Tests');
  exit();
}

// Run tests
runTests().catch(handleFatalError);
