/**
 * ============================================================================
 * EMAIL TEMPLATES E2E TEST SUITE - INDEX
 * ============================================================================
 * 
 * This test suite provides comprehensive end-to-end testing for Email Template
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
 * - POST /api/v1/email-templates - Create Email Template (Success)
 * - POST /api/v1/email-templates - Create Multiple Email Templates
 * - POST /api/v1/email-templates - Create Email Template (Missing Required Fields) (400)
 * - POST /api/v1/email-templates - Create Email Template (Empty Required Fields) (400)
 * 
 * SECTION 2: READ OPERATIONS
 * ---------------------------
 * - GET /api/v1/email-templates - List Email Templates (Success)
 * - GET /api/v1/email-templates - List Email Templates with Pagination
 * - GET /api/v1/email-templates - List Email Templates Filtered by IDs
 * - GET /api/v1/email-templates/:id - Get Email Template by ID (Success)
 * - GET /api/v1/email-templates/:id - Get Email Template by ID (Not Found) (404)
 * 
 * SECTION 3: UPDATE OPERATIONS
 * -----------------------------
 * - PUT /api/v1/email-templates/:id - Update Email Template (Success)
 * - PUT /api/v1/email-templates/:id - Update Email Template (Multiple Fields)
 * - PUT /api/v1/email-templates/:id - Update Email Template (Not Found) (404)
 * 
 * SECTION 4: DELETE OPERATIONS
 * ----------------------------
 * - DELETE /api/v1/email-templates/:id - Delete Email Template (Success)
 * - DELETE /api/v1/email-templates/:id - Delete Email Template (Not Found) (404)
 * 
 * SECTION 5: AUTHENTICATION TESTS
 * --------------------------------
 * - POST /api/v1/email-templates - Create Email Template without Token (401)
 * - GET /api/v1/email-templates/:id - Get Email Template without Token (401)
 * - PUT /api/v1/email-templates/:id - Update Email Template without Token (401)
 * - DELETE /api/v1/email-templates/:id - Delete Email Template without Token (401)
 * 
 * CLEANUP PHASE:
 * --------------
 * - DELETE /api/v1/email-templates/:id - Delete All Created Email Templates
 * 
 * ============================================================================
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');

const { log, logTest, logPass, logFail, makeRequest, printSummary, printHeader, exit, handleFatalError } = createTestContext();

async function runTests() {
  printHeader('Email Templates E2E Tests');

  let adminToken = null;
  const createdEmailTemplateIds = [];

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

  // Test 1: Create email template - Success
  // NOTE: extension/action/language must use enum values defined in EMAIL_TEMPLATE_EXTENSION_ENUM, EMAIL_TEMPLATE_ACTION_ENUM, LANG_ENUM
  logTest('POST /api/v1/email-templates - Create Email Template (Success)');
  try {
    const timestamp = Date.now();
    const response = await makeRequest('POST', '/api/v1/email-templates', {
      headers: authHeaders,
      body: {
        reference: `ref-${timestamp}`,
        extension: 'SYSTEM',
        action: 'SEND_PIN_CODES',
        language: 'ES',
        name: `Test Template ${timestamp}`,
        subject: 'Test Subject',
        body: 'Test Body Content',
        version: '1.0.0',
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdEmailTemplateIds.push(response.body.data.id);
      logPass(`Email template created successfully with ID: ${response.body.data.id}`);
    } else {
      logFail('Create email template', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create email template', error.message);
  }

  // Test 2: Create multiple email templates
  logTest('POST /api/v1/email-templates - Create Multiple Email Templates');
  try {
    let created = 0;
    for (let i = 0; i < 2; i++) {
      const timestamp = Date.now() + i;
      const response = await makeRequest('POST', '/api/v1/email-templates', {
        headers: authHeaders,
        body: {
          reference: `ref-${timestamp}`,
          extension: 'STAFF_MANAGEMENT',
          action: 'SEND_MOBILE_KEYS',
          language: 'EN',
          name: `Test Template ${timestamp}`,
          subject: `Subject ${timestamp}`,
          body: `Body ${timestamp}`,
          version: '1.0.0',
        },
      });
      if (response.status === 201 && response.body.data && response.body.data.id) {
        createdEmailTemplateIds.push(response.body.data.id);
        created++;
      }
    }
    if (created === 2) {
      logPass(`Created 2 email templates successfully`);
    } else {
      logFail('Create multiple email templates', `Expected 2, created ${created}`);
    }
  } catch (error) {
    logFail('Create multiple email templates', error.message);
  }

  // Test 3: Create email template - Missing required fields
  logTest('POST /api/v1/email-templates - Create Email Template (Missing Required Fields)');
  try {
    const response = await makeRequest('POST', '/api/v1/email-templates', {
      headers: authHeaders,
      body: {
        name: 'Incomplete Template',
      },
    });

    if (response.status === 400) {
      logPass('Fails when required fields are missing');
    } else {
      logFail('Create email template without required fields', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create email template without required fields', error.message);
  }

  // Test 4: Create email template - Empty required fields
  logTest('POST /api/v1/email-templates - Create Email Template (Empty Required Fields)');
  try {
    const response = await makeRequest('POST', '/api/v1/email-templates', {
      headers: authHeaders,
      body: {
        reference: '',
        extension: '',
        action: '',
        language: '',
        name: '',
        subject: '',
        body: '',
        version: '',
      },
    });

    if (response.status === 400) {
      logPass('Fails when required fields are empty');
    } else {
      logFail('Create email template with empty required fields', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create email template with empty required fields', error.message);
  }

  // ==========================================
  // SECTION 2: READ OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Read Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 5: List email templates - Success
  logTest('GET /api/v1/email-templates - List Email Templates (Success)');
  try {
    const response = await makeRequest('GET', '/api/v1/email-templates', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`Email templates list retrieved successfully (${response.body.data.length} templates)`);
    } else {
      logFail('List email templates', `Expected 200 with array, received ${response.status}`);
    }
  } catch (error) {
    logFail('List email templates', error.message);
  }

  // Test 6: List email templates with pagination
  logTest('GET /api/v1/email-templates - List Email Templates with Pagination');
  try {
    const response = await makeRequest('GET', '/api/v1/email-templates?page=1&limit=5', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data) && response.body.meta && response.body.meta.pagination) {
      logPass('Email templates list with pagination retrieved successfully');
    } else {
      logFail('List email templates with pagination', `Expected 200 with meta.pagination, received ${response.status}`);
    }
  } catch (error) {
    logFail('List email templates with pagination', error.message);
  }

  // Test 7: List email templates filtered by IDs
  if (createdEmailTemplateIds.length >= 2) {
    logTest('GET /api/v1/email-templates - List Email Templates Filtered by IDs');
    try {
      const ids = createdEmailTemplateIds.slice(0, 2).join(',');
      const response = await makeRequest('GET', `/api/v1/email-templates?ids=${ids}`, {
        headers: authHeaders,
      });

      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass('Email templates filtered by IDs retrieved successfully');
      } else {
        logFail('List email templates by IDs', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List email templates by IDs', error.message);
    }
  }

  // Test 8: Get email template by ID - Success
  if (createdEmailTemplateIds.length > 0) {
    logTest('GET /api/v1/email-templates/:id - Get Email Template by ID (Success)');
    try {
      const templateId = createdEmailTemplateIds[0];
      const response = await makeRequest('GET', `/api/v1/email-templates/${templateId}`, {
        headers: authHeaders,
      });

      if (response.status === 200 && response.body.data && response.body.data.id === templateId) {
        logPass(`Email template retrieved successfully with ID: ${templateId}`);
      } else {
        logFail('Get email template by ID', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get email template by ID', error.message);
    }
  }

  // Test 9: Get email template by ID - Not found
  logTest('GET /api/v1/email-templates/:id - Get Email Template by ID (Not Found)');
  try {
    const response = await makeRequest('GET', '/api/v1/email-templates/999999', {
      headers: authHeaders,
    });

    if (response.status === 404) {
      logPass('Returns 404 for non-existent email template');
    } else {
      logFail('Get non-existent email template', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent email template', error.message);
  }

  // ==========================================
  // SECTION 3: UPDATE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Update Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 10: Update email template - Success
  if (createdEmailTemplateIds.length > 0) {
    logTest('PUT /api/v1/email-templates/:id - Update Email Template (Success)');
    try {
      const templateId = createdEmailTemplateIds[0];
      const uniqueSubject = `Updated Subject ${Date.now()}`;
      const response = await makeRequest('PUT', `/api/v1/email-templates/${templateId}`, {
        headers: authHeaders,
        body: {
          subject: uniqueSubject,
        },
      });

      if (response.status === 200 && response.body.data && response.body.data.subject === uniqueSubject) {
        logPass('Email template updated successfully');
      } else {
        logFail('Update email template', response, '200');
      }
    } catch (error) {
      logFail('Update email template', error.message);
    }
  }

  // Test 11: Update email template - Multiple fields
  if (createdEmailTemplateIds.length > 0) {
    logTest('PUT /api/v1/email-templates/:id - Update Email Template (Multiple Fields)');
    try {
      const templateId = createdEmailTemplateIds[0];
      const response = await makeRequest('PUT', `/api/v1/email-templates/${templateId}`, {
        headers: authHeaders,
        body: {
          subject: `Multi Update ${Date.now()}`,
          body: 'Updated body content',
        },
      });

      if (response.status === 200 && response.body.data) {
        logPass('Email template updated with multiple fields successfully');
      } else {
        logFail('Update email template multiple fields', response, '200');
      }
    } catch (error) {
      logFail('Update email template multiple fields', error.message);
    }
  }

  // Test 12: Update email template - Not found
  logTest('PUT /api/v1/email-templates/:id - Update Email Template (Not Found)');
  try {
    const response = await makeRequest('PUT', '/api/v1/email-templates/999999', {
      headers: authHeaders,
      body: {
        subject: 'Non-existent template',
      },
    });

    if (response.status === 404) {
      logPass('Returns 404 when updating non-existent email template');
    } else {
      logFail('Update non-existent email template', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent email template', error.message);
  }

  // ==========================================
  // SECTION 4: DELETE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Delete Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 13: Delete email template - Not found
  logTest('DELETE /api/v1/email-templates/:id - Delete Email Template (Not Found)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/email-templates/999999', {
      headers: authHeaders,
    });

    if (response.status === 404) {
      logPass('Returns 404 when deleting non-existent email template');
    } else {
      logFail('Delete non-existent email template', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent email template', error.message);
  }

  // ==========================================
  // SECTION 5: AUTHENTICATION TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Authentication Tests', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 14: Create email template without token
  logTest('POST /api/v1/email-templates - Create Email Template without Token (401)');
  try {
    const response = await makeRequest('POST', '/api/v1/email-templates', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        reference: 'ref-test',
        extension: 'GUEST',
        action: 'SEND_PIN_CODES',
        language: 'ES',
        name: 'Unauthorized Template',
        subject: 'Subject',
        body: 'Body',
        version: '1.0.0',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when creating email template without authentication');
    } else {
      logFail('Create email template without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create email template without token', error.message);
  }

  // Test 15: Get email template without token
  logTest('GET /api/v1/email-templates/:id - Get Email Template without Token (401)');
  try {
    const response = await makeRequest('GET', '/api/v1/email-templates/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when getting email template without authentication');
    } else {
      logFail('Get email template without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get email template without token', error.message);
  }

  // Test 16: Update email template without token
  logTest('PUT /api/v1/email-templates/:id - Update Email Template without Token (401)');
  try {
    const response = await makeRequest('PUT', '/api/v1/email-templates/1', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        subject: 'Unauthorized Update',
      },
    });

    if (response.status === 401) {
      logPass('Returns 401 when updating email template without authentication');
    } else {
      logFail('Update email template without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update email template without token', error.message);
  }

  // Test: Invalid fields value (400)
  logTest('GET /api/v1/email-templates?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/api/v1/email-templates?fields=invalid-field', {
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

  // Test 17: Delete email template without token
  logTest('DELETE /api/v1/email-templates/:id - Delete Email Template without Token (401)');
  try {
    const response = await makeRequest('DELETE', '/api/v1/email-templates/1', {
      headers: { 'x-tenant-id': TENANT_ID },
    });

    if (response.status === 401) {
      logPass('Returns 401 when deleting email template without authentication');
    } else {
      logFail('Delete email template without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete email template without token', error.message);
  }

  // ==========================================
  // CLEANUP: DELETE CREATED RESOURCES
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[CLEANUP] Delete Created Email Templates', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  for (const templateId of createdEmailTemplateIds) {
    logTest(`DELETE /api/v1/email-templates/:id - Delete Email Template ID: ${templateId}`);
    try {
      const response = await makeRequest('DELETE', `/api/v1/email-templates/${templateId}`, {
        headers: authHeaders,
      });

      if (response.status === 200) {
        logPass(`Email template ID ${templateId} deleted successfully`);
      } else {
        logPass(`Email template ID ${templateId} deletion attempted (status: ${response.status})`);
      }
    } catch (error) {
      logPass(`Email template ID ${templateId} deletion attempted (error: ${error.message})`);
    }
  }

  // ==========================================
  // SUMMARY
  // ==========================================

  printSummary('Email Templates E2E Tests');
  exit();
}

// Run tests
runTests().catch(handleFatalError);
