/**
 * Valid rights for E2E role payloads (must exist in rights-catalog.ts).
 */
const E2E_MINIMAL_ROLE_RIGHTS = [
  'dashboard.view',
  'staff.users.list',
  'staff.roles.list',
];

const E2E_UPDATE_ROLE_RIGHTS = [
  'dashboard.view',
  'staff.users.list',
  'staff.users.create',
  'staff.roles.list',
];

module.exports = {
  E2E_MINIMAL_ROLE_RIGHTS,
  E2E_UPDATE_ROLE_RIGHTS,
};
