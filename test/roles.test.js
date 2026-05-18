/**
 * ============================================================================
 * ROLES E2E TEST SUITE - INDEX
 * ============================================================================
 * 
 * This test suite provides exhaustive end-to-end testing for Role CRUD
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
 * 2. Get Test User ID
 *    - GET /v1/users - Get User ID for Testing
 * 
 * SECTION 1: CREATE ROLE CLEAN (ONLY NAME)
 * -----------------------------------------
 * - POST /v1/roles - Create Role (Clean, Only Name)
 * 
 * SECTION 2: ADD USER TO ROLE
 * -----------------------------
 * - PUT /v1/roles/:id - Add User to Role
 *   - Verify user was added correctly
 * 
 * SECTION 3: UPDATE PERMISSIONS
 * ------------------------------
 * - PUT /v1/roles/:id - Update Permissions
 *   - Verify permissions were updated
 *   - Verify user relation was preserved
 * 
 * SECTION 4: REMOVE USER FROM ROLE
 * ----------------------------------
 * - PUT /v1/roles/:id - Remove User from Role
 *   - Verify user relation was removed
 * 
 * SECTION 5: UPDATE NAME ONLY (PRESERVE RELATIONS)
 * -------------------------------------------------
 * - PUT /v1/roles/:id - Update Name Only
 *   - Verify user relation is preserved
 * 
 * SECTION 6: CREATE ROLE WITH DUPLICATE NAME
 * -------------------------------------------
 * - POST /v1/roles - Create Role with Duplicate Name
 *   - Should fail with 409/400
 * 
 * SECTION 7: UPDATE TO DUPLICATE NAME
 * ------------------------------------
 * - POST /v1/roles - Create Second Role
 * - PUT /v1/roles/:id - Update to Duplicate Name
 *   - Should fail with 409/400
 * 
 * SECTION 8: ADDITIONAL IMPORTANT TESTS
 * -------------------------------------
 * - POST /v1/roles - Create Role with Empty Name (400)
 * - POST /v1/roles - Create Role without Name (400)
 * - PUT /v1/roles/:id - Update Role with Empty Name (400)
 * - GET /v1/roles/:id - Get Role (Not Found - 404)
 * - PUT /v1/roles/:id - Update Role (Not Found - 404)
 * - GET /v1/roles - List Roles (With Pagination)
 * - PUT /v1/roles/:id - Update Role with Invalid User ID (400/404)
 * - PUT /v1/roles/:id - Update Permissions Only (Preserve Relations)
 * 
 * SECTION 9: AUTHENTICATION TESTS
 * ---------------------------------
 * - POST /v1/roles - Create Role without Token (401)
 * - GET /v1/roles/:id - Get Role without Token (401)
 * - PUT /v1/roles/:id - Update Role without Token (401)
 * - DELETE /v1/roles/:id - Delete Role without Token (401)
 * - DELETE /v1/roles/:id - Delete Role (Not Found) (404)
 * 
 * CLEANUP PHASE:
 * --------------
 * - DELETE /v1/roles/:id - Delete Second Role
 * - DELETE /v1/roles/:id - Delete Main Role
 * 
 * ============================================================================
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');
const { E2E_MINIMAL_ROLE_RIGHTS } = require('./fixtures/e2e-role-rights');

const { log, logTest, logPass, logFail, makeRequest, printSummary, printHeader, exit, handleFatalError } = createTestContext();

const DEFAULT_EXTENSION = 'STAFF';

/** Valid POST /v1/roles body (rights required since RBAC). */
function roleCreateBody(overrides = {}) {
  return {
    extension: DEFAULT_EXTENSION,
    rights: E2E_MINIMAL_ROLE_RIGHTS,
    ...overrides,
  };
}

async function runTests() {
  printHeader('Exhaustive Roles E2E Tests');

  let adminToken = null;
  let createdRoleId = null;
  let createdUserId = null;
  let testRoleName = `TestRole_${Date.now()}`;
  let secondRoleName = `SecondRole_${Date.now()}`;
  let caseInsensitiveRoleNameUpper = `CaseRole_${Date.now()}`;
  let caseInsensitiveRoleNameLower = caseInsensitiveRoleNameUpper.toLowerCase();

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
      exit();
    }
  } catch (error) {
    logFail('Admin login', error.message);
    log('\n[ERROR] Cannot proceed without admin token', 'red');
    exit();
  }

  // ==========================================
  // SETUP: GET USER ID FOR TESTING
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SETUP] Get User ID for Testing', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  logTest('POST /v1/extensions/staff/users - Create User for Role Tests');
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        name: `RoleTestUser_${Date.now()}`,
        email: `role-test-${Date.now()}@example.com`,
        password: 'Password123!',
        hasOSAccessAccount: true,
      },
    });

    if (response.status === 201 && response.body.data?.id) {
      createdUserId = response.body.data.id;
      logPass(`Created user for role tests: ${createdUserId}`);
    } else {
      logFail('Create user for role tests', `Status: ${response.status}`);
    }
  } catch (error) {
    logFail('Create user for role tests', error.message);
  }

  // ==========================================
  // SECTION 1: CREATE ROLE CLEAN (ONLY NAME)
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Create Clean Role (Only Name)', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  logTest('POST /v1/roles - Create Role (Clean, Only Name)');
  try {
    const response = await makeRequest('POST', '/v1/roles', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: roleCreateBody({ name: testRoleName }),
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdRoleId = response.body.data.id;
      logPass(`Role created successfully with ID: ${createdRoleId}`);
      
      // Verify role has no users
      if (!response.body.data.users || response.body.data.users.length === 0) {
        logPass('Role created without users (as expected)');
      }
    } else {
      logFail('Create role', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create role', error.message);
  }

  // ==========================================
  // SECTION 2: ADD USER TO ROLE
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Add User to Role', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  if (createdRoleId && createdUserId) {
    logTest('PUT /v1/roles/:id - Add User to Role');
    try {
      const response = await makeRequest('PUT', `/v1/roles/${createdRoleId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          userIds: [createdUserId],
        },
      });

      if (response.status === 200 && response.body.data) {
        logPass('User added to role successfully');
        
        // Verify user was added
        const getResponse = await makeRequest('GET', `/v1/roles/${createdRoleId}?includeRelations=users`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data && getResponse.body.data.users) {
          const userIds = getResponse.body.data.users.map(u => u.id);
          if (userIds.includes(createdUserId)) {
            logPass(`Verified: User ID ${createdUserId} is in role`);
          } else {
            logFail('Verify user added', `User ID ${createdUserId} not found in role users`);
          }
        }
      } else {
        logFail('Add user to role', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Add user to role', error.message);
    }
  }

  // ==========================================
  // SECTION 3: UPDATE PERMISSIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Update Permissions (Preserve User)', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  const profileRights = [
    'staff.accessProfiles.list',
    'staff.accessProfiles.create',
    'staff.accessProfiles.update',
    'staff.accessProfiles.delete',
  ];

  if (createdRoleId) {
    logTest('PUT /v1/roles/:id - Update rights');
    try {
      const response = await makeRequest('PUT', `/v1/roles/${createdRoleId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          rights: profileRights,
        },
      });

      if (response.status === 200 && response.body.data) {
        logPass('Rights updated successfully');
        
        // Verify rights were updated AND user was preserved
        const getResponse = await makeRequest('GET', `/v1/roles/${createdRoleId}?includeRelations=users`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data) {
          const hasUser = getResponse.body.data.users && getResponse.body.data.users.some(u => u.id === createdUserId);
          const roleRights = getResponse.body.data.rights || [];
          const hasRights = profileRights.every((r) => roleRights.includes(r));
          
          if (hasUser && hasRights) {
            logPass(`Verified: Rights updated, User ID ${createdUserId} preserved`);
          } else {
            logFail('Verify rights and user preserved', `User preserved: ${hasUser}, Rights updated: ${hasRights}`);
          }
        }
      } else {
        logFail('Update rights', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update rights', error.message);
    }
  }

  // ==========================================
  // SECTION 4: REMOVE USER FROM ROLE
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Remove User from Role', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  if (createdRoleId) {
    logTest('PUT /v1/roles/:id - Remove User from Role');
    try {
      const response = await makeRequest('PUT', `/v1/roles/${createdRoleId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          userIds: [],
        },
      });

      if (response.status === 200 && response.body.data) {
        logPass('User removed from role');
        
        // Verify user was removed
        const getResponse = await makeRequest('GET', `/v1/roles/${createdRoleId}?includeRelations=users`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data) {
          const usersEmpty = !getResponse.body.data.users || getResponse.body.data.users.length === 0;
          
          if (usersEmpty) {
            logPass('Verified: User removed from role');
          } else {
            logFail('Verify user removed', `Users empty: ${usersEmpty}`);
          }
        }
      } else {
        logFail('Remove user from role', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Remove user from role', error.message);
    }
  }

  // ==========================================
  // SECTION 5: UPDATE NAME ONLY (PRESERVE RELATIONS)
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Update Name Only (Preserve Relations)', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // First, add user back for this test
  if (createdRoleId && createdUserId) {
    // Add user back
    try {
      await makeRequest('PUT', `/v1/roles/${createdRoleId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          userIds: [createdUserId],
        },
      });
    } catch (error) {
      // Continue anyway
    }

    logTest('PUT /v1/roles/:id - Update Name Only');
    const newName = `RenamedRole_${Date.now()}`;
    try {
      const response = await makeRequest('PUT', `/v1/roles/${createdRoleId}`, {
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
        testRoleName = newName; // Update for later tests
        
        // Verify user relation is preserved
        const getResponse = await makeRequest('GET', `/v1/roles/${createdRoleId}?includeRelations=users`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data) {
          const hasUser = getResponse.body.data.users && getResponse.body.data.users.some(u => u.id === createdUserId);
          
          if (hasUser) {
            logPass('Verified: User relation preserved after name update');
          } else {
            logFail('Verify user preserved after name update', `User: ${hasUser}`);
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
  // SECTION 6: CREATE ROLE WITH DUPLICATE NAME
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Create Role with Duplicate Name', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  if (createdRoleId) {
    logTest('POST /v1/roles - Create Role with Duplicate Name');
    try {
      // Get current role name
      const getResponse = await makeRequest('GET', `/v1/roles/${createdRoleId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      if (getResponse.status === 200 && getResponse.body.data) {
        const duplicateName = getResponse.body.data.name;
        
        const response = await makeRequest('POST', '/v1/roles', {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
          body: roleCreateBody({ name: duplicateName }),
        });

        if (response.status === 409 || response.status === 400) {
          logPass(`Fails with duplicate name (${response.status})`);
        } else {
          logFail('Create role with duplicate name', `Expected 400 or 409, received ${response.status}`);
        }
      }
    } catch (error) {
      logFail('Create role with duplicate name', error.message);
    }
  }

  // ==========================================
  // SECTION 6.1: CASE-INSENSITIVE DUPLICATE NAME
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Case-Insensitive Duplicate Role Name', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Create role with upper-case name
  let caseInsensitiveRoleId = null;
  logTest('POST /v1/roles - Create Role (Base Name for Case-Insensitive Test)');
  try {
    const response = await makeRequest('POST', '/v1/roles', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: roleCreateBody({ name: caseInsensitiveRoleNameUpper }),
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      caseInsensitiveRoleId = response.body.data.id;
      logPass(
        `Base role for case-insensitive test created with ID: ${caseInsensitiveRoleId}`,
      );
    } else {
      logFail(
        'Create base role for case-insensitive test',
        `Expected 201, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail(
      'Create base role for case-insensitive test',
      error.message,
    );
  }

  // Attempt to create role with same name but different casing
  if (caseInsensitiveRoleId) {
    logTest(
      'POST /v1/roles - Create Role (Duplicate Name with Different Casing)',
    );
    try {
      const response = await makeRequest('POST', '/v1/roles', {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: roleCreateBody({ name: caseInsensitiveRoleNameLower }),
      });

      if (response.status === 409 || response.status === 400) {
        logPass(
          `Fails when creating role with same name but different casing (Status: ${response.status})`,
        );
      } else {
        logFail(
          'Create role with case-insensitive duplicate name',
          `Expected 400 or 409, received ${response.status}`,
        );
      }
    } catch (error) {
      logFail(
        'Create role with case-insensitive duplicate name',
        error.message,
      );
    }
  }

  // ==========================================
  // SECTION 7: CREATE SECOND ROLE AND UPDATE TO DUPLICATE NAME
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Create Second Role and Update to Duplicate Name', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  let secondRoleId = null;

  // Create second role
  logTest('POST /v1/roles - Create Second Role');
  try {
    const response = await makeRequest('POST', '/v1/roles', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: roleCreateBody({ name: secondRoleName }),
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      secondRoleId = response.body.data.id;
      logPass(`Second role created with ID: ${secondRoleId}`);
    } else {
      logFail('Create second role', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create second role', error.message);
  }

  // Try to update second role to duplicate name
  if (secondRoleId && createdRoleId) {
    logTest('PUT /v1/roles/:id - Update to Duplicate Name');
    try {
      // Get first role name
      const getResponse = await makeRequest('GET', `/v1/roles/${createdRoleId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      if (getResponse.status === 200 && getResponse.body.data) {
        const duplicateName = getResponse.body.data.name;
        
        const updateResponse = await makeRequest('PUT', `/v1/roles/${secondRoleId}`, {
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
  // SECTION 8: ADDITIONAL IMPORTANT TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Additional Important Tests', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test: Create role with empty name
  logTest('POST /v1/roles - Create Role with Empty Name');
  try {
    const response = await makeRequest('POST', '/v1/roles', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: roleCreateBody({ name: '' }),
    });

    if (response.status === 400) {
      logPass('Fails when name is empty string');
    } else {
      logFail('Create role with empty name', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create role with empty name', error.message);
  }

  // Test: Create role without name
  logTest('POST /v1/roles - Create Role without Name');
  try {
    const response = await makeRequest('POST', '/v1/roles', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        extension: DEFAULT_EXTENSION,
        rights: E2E_MINIMAL_ROLE_RIGHTS,
      },
    });

    if (response.status === 400) {
      logPass('Fails when name is missing');
    } else {
      logFail('Create role without name', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create role without name', error.message);
  }

  // Test: Update role with empty name
  if (createdRoleId) {
    logTest('PUT /v1/roles/:id - Update Role with Empty Name');
    try {
      const response = await makeRequest('PUT', `/v1/roles/${createdRoleId}`, {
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
        logFail('Update role with empty name', `Expected 400, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update role with empty name', error.message);
    }
  }

  // Test: Get role by ID - Not found
  logTest('GET /v1/roles/:id - Get Role (Not Found)');
  try {
    const response = await makeRequest('GET', '/v1/roles/999999', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 404) {
      logPass('Returns 404 when role not found');
    } else {
      logFail('Get non-existent role', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent role', error.message);
  }

  // Test: Update role - Not found
  logTest('PUT /v1/roles/:id - Update Role (Not Found)');
  try {
    const response = await makeRequest('PUT', '/v1/roles/999999', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: {
        name: 'Non-existent role',
      },
    });

    if (response.status === 404) {
      logPass('Returns 404 when updating non-existent role');
    } else {
      logFail('Update non-existent role', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent role', error.message);
  }

  // Test: List roles with pagination
  logTest('GET /v1/roles - List Roles (With Pagination)');
  try {
    const response = await makeRequest('GET', '/v1/roles?page=1&limit=5', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 200 && response.body.data && response.body.meta && response.body.meta.pagination) {
      logPass('Listed roles with pagination successfully');
    } else {
      logFail('List roles with pagination', `Expected 200 with meta.pagination, received ${response.status}`);
    }
  } catch (error) {
    logFail('List roles with pagination', error.message);
  }

  // Test: Update role with invalid user ID
  if (createdRoleId) {
    logTest('PUT /v1/roles/:id - Update Role with Invalid User ID');
    try {
      const response = await makeRequest('PUT', `/v1/roles/${createdRoleId}`, {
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
        logFail('Update role with invalid user ID', `Expected 400 or 404, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update role with invalid user ID', error.message);
    }
  }

  const staffUserRights = [
    'staff.users.list',
    'staff.users.create',
    'staff.users.update',
    'staff.users.delete',
  ];

  // Test: Update rights only (preserve all relations)
  if (createdRoleId && createdUserId) {
    logTest('PUT /v1/roles/:id - Update Rights Only (Preserve Relations)');
    // Ensure user is added first
    try {
      await makeRequest('PUT', `/v1/roles/${createdRoleId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          userIds: [createdUserId],
        },
      });
    } catch (error) {
      // Continue anyway
    }

    try {
      const response = await makeRequest('PUT', `/v1/roles/${createdRoleId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
        body: {
          rights: staffUserRights,
        },
      });

      if (response.status === 200 && response.body.data) {
        logPass('Rights updated successfully');
        
        // Verify user relation is preserved
        const getResponse = await makeRequest('GET', `/v1/roles/${createdRoleId}?includeRelations=users`, {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        });

        if (getResponse.status === 200 && getResponse.body.data) {
          const hasUser = getResponse.body.data.users && getResponse.body.data.users.some(u => u.id === createdUserId);
          const roleRights = getResponse.body.data.rights || [];
          const hasRights = staffUserRights.every((r) => roleRights.includes(r));
          
          if (hasUser && hasRights) {
            logPass('Verified: User relation preserved after rights update');
          } else {
            logFail('Verify user preserved after rights update', `User: ${hasUser}, Rights: ${hasRights}`);
          }
        }
      } else {
        logFail('Update rights only', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update rights only', error.message);
    }
  }

  // ==========================================
  // SECTION 9: AUTHENTICATION TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Authentication Tests', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test: Create role without authentication
  logTest('POST /v1/roles - Create Role without Token (401)');
  try {
    const response = await makeRequest('POST', '/v1/roles', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: roleCreateBody({ name: 'Unauthorized Role' }),
    });

    if (response.status === 401) {
      logPass('Returns 401 when creating role without authentication');
    } else {
      logFail('Create role without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create role without token', error.message);
  }

  // Test: Get role without authentication
  logTest('GET /v1/roles/:id - Get Role without Token (401)');
  try {
    const response = await makeRequest('GET', '/v1/roles/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when getting role without authentication');
    } else {
      logFail('Get role without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get role without token', error.message);
  }

  // Test: Update role without authentication
  logTest('PUT /v1/roles/:id - Update Role without Token (401)');
  try {
    const response = await makeRequest('PUT', '/v1/roles/1', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        name: 'Unauthorized Update',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when updating role without authentication');
    } else {
      logFail('Update role without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update role without token', error.message);
  }

  // Test: Delete role without authentication
  logTest('DELETE /v1/roles/:id - Delete Role without Token (401)');
  try {
    const response = await makeRequest('DELETE', '/v1/roles/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when deleting role without authentication');
    } else {
      logFail('Delete role without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete role without token', error.message);
  }

  // Test: Delete role - Not found
  logTest('DELETE /v1/roles/:id - Delete Role (Not Found)');
  try {
    const response = await makeRequest('DELETE', '/v1/roles/999999', {
      headers: {
        'x-tenant-id': TENANT_ID,
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (response.status === 404) {
      logPass('Returns 404 when deleting non-existent role');
    } else {
      logFail('Delete non-existent role', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent role', error.message);
  }

  // Test: Invalid fields value (400)
  logTest('GET /v1/roles?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/v1/roles?fields=invalid-field', {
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

  if (caseInsensitiveRoleId) {
    logTest('DELETE /v1/roles/:id - Delete Case-Insensitive Test Role');
    try {
      const response = await makeRequest('DELETE', `/v1/roles/${caseInsensitiveRoleId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });
      if (response.status === 200 || response.status === 204) {
        logPass('Case-insensitive test role deleted');
      } else {
        logPass(`Case-insensitive role deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`Case-insensitive role deletion attempted (error: ${error.message})`);
    }
  }

  // Delete second role
  if (secondRoleId) {
    logTest('DELETE /v1/roles/:id - Delete Second Role');
    try {
      const response = await makeRequest('DELETE', `/v1/roles/${secondRoleId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      if (response.status === 200) {
        logPass(`Second role deleted successfully`);
      } else {
        logPass(`Second role deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`Second role deletion attempted (error: ${error.message})`);
    }
  }

  if (createdUserId) {
    logTest('DELETE /v1/extensions/staff/users/:id - Delete Test User');
    try {
      const response = await makeRequest(
        'DELETE',
        `/v1/extensions/staff/users/${createdUserId}`,
        {
          headers: {
            'x-tenant-id': TENANT_ID,
            'Authorization': `Bearer ${adminToken}`,
          },
        },
      );
      if (response.status === 200 || response.status === 204) {
        logPass('Test user deleted');
      } else {
        logPass(`Test user deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`Test user deletion attempted (error: ${error.message})`);
    }
  }

  // Delete main role
  if (createdRoleId) {
    logTest('DELETE /v1/roles/:id - Delete Main Role');
    try {
      const response = await makeRequest('DELETE', `/v1/roles/${createdRoleId}`, {
        headers: {
          'x-tenant-id': TENANT_ID,
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      if (response.status === 200) {
        logPass(`Main role deleted successfully`);
      } else {
        logPass(`Main role deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`Main role deletion attempted (error: ${error.message})`);
    }
  }

  // ==========================================
  // SUMMARY
  // ==========================================

  printSummary('Exhaustive Roles E2E Tests');
  exit();
}

// Run tests
runTests().catch(handleFatalError);
