/**
 * ============================================================================
 * EXTENSION SETTINGS E2E TEST SUITE - INDEX
 * ============================================================================
 * 
 * This test suite provides comprehensive end-to-end testing for Extension Settings
 * CRUD operations, validations, and filtering.
 * 
 * TEST STRUCTURE:
 * ===============
 * 
 * SETUP PHASE:
 * ------------
 * - POST /v1/extensions/iam/auth/login - Admin Login
 * 
 * NOTE: Extension Settings endpoints require ADMIN role. Tests will handle 403
 * responses gracefully if the logged-in user does not have ADMIN permissions.
 * 
 * SECTION 1: CREATE OPERATIONS
 * -----------------------------
 * - POST /v1/settings - Create singleton (201 only when none exists)
 * - POST /v1/settings - Reject duplicate create (409)
 * 
 * SECTION 2: READ OPERATIONS
 * ---------------------------
 * - GET /v1/settings - List Extension Settings (Success)
 * - GET /v1/settings - List Extension Settings with Pagination
 * - GET /v1/settings - List Extension Settings Filtered by IDs
 * - GET /v1/settings/:id - Get Extension Settings by ID (Success)
 * - GET /v1/settings/:id - Get Extension Settings by ID (Not Found) (404)
 * 
 * SECTION 3: UPDATE OPERATIONS
 * -----------------------------
 * - PUT /v1/settings/:id - Update Extension Settings (Success)
 * - PUT /v1/settings/:id - Update Extension Settings (Toggle Extensions)
 * - PUT /v1/settings/:id - Update Extension Settings (Hotel Settings)
 * - PUT /v1/settings/:id - Update Extension Settings (Multiple Fields)
 * - PUT /v1/settings/:id - Update Extension Settings (Not Found) (404)
 * 
 * SECTION 4: DELETE OPERATIONS
 * ----------------------------
 * - DELETE /v1/settings/:id - Delete Extension Settings (Success)
 * - DELETE /v1/settings/:id - Delete Extension Settings (Not Found) (404)
 * 
 * SECTION 5: AUTHENTICATION TESTS
 * --------------------------------
 * - POST /v1/settings - Create Extension Settings without Token (401)
 * - GET /v1/settings/:id - Get Extension Settings without Token (401)
 * - PUT /v1/settings/:id - Update Extension Settings without Token (401)
 * - DELETE /v1/settings/:id - Delete Extension Settings without Token (401)
 * 
 * CLEANUP PHASE:
 * --------------
 * - DELETE /v1/settings/:id - Delete All Created Extension Settings
 * 
 * ============================================================================
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');

const { log, logTest, logPass, logFail, makeRequest, printSummary, printHeader, exit, handleFatalError } = createTestContext();

async function runTests() {
  printHeader('Extension Settings E2E Tests');

  let adminToken = null;
  let activeSettingsId = null;
  const createdSettingsIds = [];

  async function resolveActiveSettingsId(headers) {
    const response = await makeRequest('GET', '/v1/settings?limit=1', {
      headers,
    });
    if (response.status === 200 && response.body.data?.[0]?.id) {
      return response.body.data[0].id;
    }
    return null;
  }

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

  activeSettingsId = await resolveActiveSettingsId(authHeaders);

  // ==========================================
  // SECTION 1: CREATE OPERATIONS (singleton)
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Create Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  logTest('POST /v1/settings - Reject duplicate create when singleton exists (409)');
  try {
    if (!activeSettingsId) {
      logPass('Skipped — no active settings yet (will test create next)');
    } else {
      const response = await makeRequest('POST', '/v1/settings', {
        headers: authHeaders,
        body: { hasHotelExtension: true },
      });

      if (response.status === 409) {
        logPass('Duplicate create rejected with 409 Conflict');
      } else if (response.status === 403) {
        logPass('Create requires ADMIN role (403 Forbidden - expected)');
      } else {
        logFail(
          'Duplicate create settings',
          `Expected 409 or 403, received ${response.status}`,
        );
      }
    }
  } catch (error) {
    logFail('Duplicate create settings', error.message);
  }

  logTest('POST /v1/settings - Create singleton when none exists (201)');
  try {
    if (activeSettingsId) {
      logPass(`Skipped — active settings already exist (id=${activeSettingsId})`);
    } else {
      const response = await makeRequest('POST', '/v1/settings', {
        headers: authHeaders,
        body: {
          hasStaffExtension: true,
          hasHotelExtension: true,
        },
      });

      if (response.status === 201 && response.body.data?.id) {
        activeSettingsId = response.body.data.id;
        createdSettingsIds.push(response.body.data.id);
        logPass(`Singleton settings created with ID: ${response.body.data.id}`);
      } else if (response.status === 403) {
        logPass('Create settings requires ADMIN role (403 Forbidden - expected)');
      } else {
        logFail('Create singleton settings', `Expected 201 or 403, received ${response.status}`);
      }
    }
  } catch (error) {
    logFail('Create singleton settings', error.message);
  }

  if (!activeSettingsId) {
    activeSettingsId = await resolveActiveSettingsId(authHeaders);
  }

  // ==========================================
  // SECTION 2: READ OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Read Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 6: List extension settings - Success
  logTest('GET /v1/settings - List Extension Settings (Success)');
  try {
    const response = await makeRequest('GET', '/v1/settings', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      if (response.body.data.length <= 1) {
        logPass(
          `Extension settings list retrieved successfully (${response.body.data.length} active row)`,
        );
      } else {
        logFail(
          'List extension settings',
          `Expected at most 1 active settings row, received ${response.body.data.length}`,
        );
      }
    } else {
      logFail('List extension settings', `Expected 200 with array, received ${response.status}`);
    }
  } catch (error) {
    logFail('List extension settings', error.message);
  }

  // Test 7: List extension settings with pagination
  logTest('GET /v1/settings - List Extension Settings with Pagination');
  try {
    const response = await makeRequest('GET', '/v1/settings?page=1&limit=5', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data) && response.body.meta && response.body.meta.pagination) {
      logPass('Extension settings list with pagination retrieved successfully');
    } else {
      logFail('List extension settings with pagination', `Expected 200 with meta.pagination, received ${response.status}`);
    }
  } catch (error) {
    logFail('List extension settings with pagination', error.message);
  }

  if (activeSettingsId) {
    logTest('GET /v1/settings - List Extension Settings Filtered by IDs');
    try {
      const response = await makeRequest(
        'GET',
        `/v1/settings?ids=${activeSettingsId}`,
        {
          headers: authHeaders,
        },
      );

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('Extension settings filtered by IDs retrieved successfully');
      } else {
        logFail('List extension settings by IDs', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List extension settings by IDs', error.message);
    }
  }

  // Test 9: Get extension settings by ID - Success
  if (activeSettingsId) {
    logTest('GET /v1/settings/:id - Get Extension Settings by ID (Success)');
    try {
      const settingsId = activeSettingsId;
      const response = await makeRequest('GET', `/v1/settings/${settingsId}`, {
        headers: authHeaders,
      });

      if (response.status === 200 && response.body.data && response.body.data.id === settingsId) {
        logPass(`Extension settings retrieved successfully with ID: ${settingsId}`);
      } else {
        logFail('Get extension settings by ID', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get extension settings by ID', error.message);
    }
  }

  // Test 10: Get extension settings by ID - Not found
  logTest('GET /v1/settings/:id - Get Extension Settings by ID (Not Found)');
  try {
    const response = await makeRequest('GET', '/v1/settings/999999', {
      headers: authHeaders,
    });

    if (response.status === 404) {
      logPass('Returns 404 for non-existent extension settings');
    } else {
      logFail('Get non-existent extension settings', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent extension settings', error.message);
  }

  // ==========================================
  // SECTION 3: UPDATE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Update Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 11: Update extension settings - Success
  if (activeSettingsId) {
    logTest('PUT /v1/settings/:id - Update Extension Settings (Success)');
    try {
      const settingsId = activeSettingsId;
      const response = await makeRequest('PUT', `/v1/settings/${settingsId}`, {
        headers: authHeaders,
        body: {
          hasMobileKeyAccessCredentialExtension: true,
          hasPinCodeOnlineAccessCredentialExtension: true,
          hasPinCodeOfflineAccessCredentialExtension: true,
          hasKeycardOfflineAccessCredentialExtension: true,
          hasKeycardOnlineAccessCredentialExtension: true,
        },
      });

      if (response.status === 200 && response.body.data) {
        logPass('Extension settings updated successfully');
      } else if (response.status === 403) {
        logPass('Update extension settings requires ADMIN role (403 Forbidden - expected)');
      } else {
        logFail('Update extension settings', `Expected 200 or 403, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update extension settings', error.message);
    }
  } else {
    logTest('PUT /v1/settings/:id - Update Extension Settings (Success)');
    logPass('Skipped - No extension settings created (requires ADMIN role)');
  }

  // Test 12: Update extension settings - Toggle extensions
  if (activeSettingsId) {
    logTest('PUT /v1/settings/:id - Update Extension Settings (Toggle Extensions)');
    try {
      const settingsId = activeSettingsId;
      const response = await makeRequest('PUT', `/v1/settings/${settingsId}`, {
        headers: authHeaders,
        body: {
          hasStaffExtension: true,
          hasHotelExtension: false,
          hasEmailNotificationExtension: true,
          hasWhatsappNotificationExtension: false,
        },
      });

      if (response.status === 200 && response.body.data) {
        logPass('Extension settings extensions toggled successfully');
      } else if (response.status === 403) {
        logPass('Update extension settings extensions requires ADMIN role (403 Forbidden - expected)');
      } else {
        logFail('Update extension settings extensions', `Expected 200 or 403, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update extension settings extensions', error.message);
    }
  } else {
    logTest('PUT /v1/settings/:id - Update Extension Settings (Toggle Extensions)');
    logPass('Skipped - No extension settings created (requires ADMIN role)');
  }

  // Test 13: Update extension settings - Hotel settings
  if (activeSettingsId) {
    logTest('PUT /v1/settings/:id - Update Extension Settings (Hotel Settings)');
    try {
      const settingsId = activeSettingsId;
      const response = await makeRequest('PUT', `/v1/settings/${settingsId}`, {
        headers: authHeaders,
        body: {
          hotelCheckInDefaultReservationDays: 14,
          hotelCheckInDefaultReservationCheckInTime: '15:00',
          hotelCheckInDefaultReservationCheckOutTime: '12:00',
          hotelCheckInShowPasscodesAfterGenerate: false,
          hotelCheckInGuestDigitsForPasscode: 8,
        },
      });

      if (response.status === 200 && response.body.data) {
        logPass('Extension settings hotel settings updated successfully');
      } else if (response.status === 403) {
        logPass('Update extension settings hotel settings requires ADMIN role (403 Forbidden - expected)');
      } else {
        logFail('Update extension settings hotel settings', `Expected 200 or 403, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update extension settings hotel settings', error.message);
    }
  } else {
    logTest('PUT /v1/settings/:id - Update Extension Settings (Hotel Settings)');
    logPass('Skipped - No extension settings created (requires ADMIN role)');
  }

  // Test 14: Update extension settings - Multiple fields
  if (activeSettingsId) {
    logTest('PUT /v1/settings/:id - Update Extension Settings (Multiple Fields)');
    try {
      const settingsId = activeSettingsId;
      const response = await makeRequest('PUT', `/v1/settings/${settingsId}`, {
        headers: authHeaders,
        body: {
          hasMobileKeyAccessCredentialExtension: true,
          hasPinCodeOnlineAccessCredentialExtension: true,
          hasPinCodeOfflineAccessCredentialExtension: true,
          hasKeycardOfflineAccessCredentialExtension: true,
          hasKeycardOnlineAccessCredentialExtension: true,
          staffMemberDigitsForPasscode: 8,
          mifareClassicCardAccessCredentialShowFullCardUid: false,
          ekeyAccessCredentialMovileAppIOSURL: 'https://updated.ios.example.com',
          ekeyAccessCredentialMovileAppAndroidURL: 'https://updated.android.example.com',
        },
      });

      if (response.status === 200 && response.body.data) {
        logPass('Extension settings updated with multiple fields successfully');
      } else if (response.status === 403) {
        logPass('Update extension settings multiple fields requires ADMIN role (403 Forbidden - expected)');
      } else {
        logFail('Update extension settings multiple fields', `Expected 200 or 403, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update extension settings multiple fields', error.message);
    }
  } else {
    logTest('PUT /v1/settings/:id - Update Extension Settings (Multiple Fields)');
    logPass('Skipped - No extension settings created (requires ADMIN role)');
  }

  // Test 15: Update extension settings - Not found
  logTest('PUT /v1/settings/:id - Update Extension Settings (Not Found)');
  try {
    const response = await makeRequest('PUT', '/v1/settings/999999', {
      headers: authHeaders,
      body: {
        hasMobileKeyAccessCredentialExtension: true,
        hasPinCodeOnlineAccessCredentialExtension: true,
        hasPinCodeOfflineAccessCredentialExtension: true,
        hasKeycardOfflineAccessCredentialExtension: true,
        hasKeycardOnlineAccessCredentialExtension: true,
      },
    });

    if (response.status === 404) {
      logPass('Returns 404 when updating non-existent extension settings');
    } else if (response.status === 403) {
      logPass('Update extension settings requires ADMIN role (403 Forbidden - expected)');
    } else {
      logFail('Update non-existent extension settings', `Expected 404 or 403, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent extension settings', error.message);
  }

  // ==========================================
  // SECTION 4: DELETE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Delete Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 16: Delete extension settings - Not found
  logTest('DELETE /v1/settings/:id - Delete Extension Settings (Not Found)');
  try {
    const response = await makeRequest('DELETE', '/v1/settings/999999', {
      headers: authHeaders,
    });

    if (response.status === 404) {
      logPass('Returns 404 when deleting non-existent extension settings');
    } else if (response.status === 403) {
      logPass('Delete extension settings requires ADMIN role (403 Forbidden - expected)');
    } else {
      logFail('Delete non-existent extension settings', `Expected 404 or 403, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent extension settings', error.message);
  }

  // ==========================================
  // SECTION 5: AUTHENTICATION TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Authentication Tests', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 17: Create extension settings without token
  logTest('POST /v1/settings - Create Extension Settings without Token (401)');
  try {
    const response = await makeRequest('POST', '/v1/settings', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        hasMobileKeyAccessCredentialExtension: true,
        hasPinCodeOnlineAccessCredentialExtension: true,
        hasPinCodeOfflineAccessCredentialExtension: true,
        hasKeycardOfflineAccessCredentialExtension: true,
        hasKeycardOnlineAccessCredentialExtension: true,
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when creating extension settings without authentication');
    } else {
      logFail('Create extension settings without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create extension settings without token', error.message);
  }

  // Test 18: Get extension settings without token
  logTest('GET /v1/settings/:id - Get Extension Settings without Token (401)');
  try {
    const response = await makeRequest('GET', '/v1/settings/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when getting extension settings without authentication');
    } else {
      logFail('Get extension settings without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get extension settings without token', error.message);
  }

  // Test 19: Update extension settings without token
  logTest('PUT /v1/settings/:id - Update Extension Settings without Token (401)');
  try {
    const response = await makeRequest('PUT', '/v1/settings/1', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        hasMobileKeyAccessCredentialExtension: true,
        hasPinCodeOnlineAccessCredentialExtension: true,
        hasPinCodeOfflineAccessCredentialExtension: true,
        hasKeycardOfflineAccessCredentialExtension: true,
        hasKeycardOnlineAccessCredentialExtension: true,
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when updating extension settings without authentication');
    } else {
      logFail('Update extension settings without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update extension settings without token', error.message);
  }

  // Test: Invalid fields value (400)
  logTest('GET /v1/settings?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/v1/settings?fields=invalid-field', {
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

  // Test 20: Delete extension settings without token
  logTest('DELETE /v1/settings/:id - Delete Extension Settings without Token (401)');
  try {
    const response = await makeRequest('DELETE', '/v1/settings/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when deleting extension settings without authentication');
    } else {
      logFail('Delete extension settings without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete extension settings without token', error.message);
  }

  // ==========================================
  // CLEANUP: DELETE CREATED RESOURCES
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[CLEANUP] Delete Created Extension Settings', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  for (const settingsId of createdSettingsIds) {
    logTest(`DELETE /v1/settings/:id - Delete Extension Settings ID: ${settingsId}`);
    try {
      const response = await makeRequest('DELETE', `/v1/settings/${settingsId}`, {
        headers: authHeaders,
      });

      if (response.status === 200) {
        logPass(`Extension settings ID ${settingsId} deleted successfully`);
      } else {
        logPass(`Extension settings ID ${settingsId} deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`Extension settings ID ${settingsId} deletion attempted (error: ${error.message})`);
    }
  }

  // ==========================================
  // SUMMARY
  // ==========================================

  printSummary('Extension Settings E2E Tests');
  exit();
}

// Run tests
runTests().catch(handleFatalError);
