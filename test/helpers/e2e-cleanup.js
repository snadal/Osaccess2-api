/**
 * Tracks E2E-created entities and deletes them in reverse-safe order.
 */

function createEntityRegistry({ makeRequest, authHeaders }) {
  const userIds = new Set();
  const roleIds = new Set();
  const buildingIds = new Set();
  const adminUserIds = new Set();

  const headersFor = (token) =>
    typeof authHeaders === 'function' ? authHeaders(token) : authHeaders;

  return {
    trackUser(id) {
      if (id != null) userIds.add(Number(id));
    },
    untrackUser(id) {
      if (id != null) userIds.delete(Number(id));
    },
    trackAdminUser(id) {
      this.trackUser(id);
      if (id != null) adminUserIds.add(Number(id));
    },
    trackRole(id) {
      if (id != null) roleIds.add(Number(id));
    },
    untrackRole(id) {
      if (id != null) roleIds.delete(Number(id));
    },
    trackBuilding(id) {
      if (id != null) buildingIds.add(Number(id));
    },
    untrackBuilding(id) {
      if (id != null) buildingIds.delete(Number(id));
    },
    async cleanup(token, { reassignRoleId } = {}) {
      const headers = headersFor(token);

      for (const buildingId of buildingIds) {
        await makeRequest('DELETE', `/v1/buildings/${buildingId}`, { headers });
      }

      for (const userId of adminUserIds) {
        if (reassignRoleId != null) {
          await makeRequest('PUT', `/v1/extensions/staff/users/${userId}`, {
            headers,
            body: { roleId: reassignRoleId },
          });
        }
      }

      for (const userId of userIds) {
        await makeRequest('DELETE', `/v1/extensions/staff/users/${userId}`, {
          headers,
        });
      }

      for (const roleId of roleIds) {
        await makeRequest('DELETE', `/v1/extensions/staff/roles/${roleId}`, {
          headers,
        });
      }
    },
  };
}

module.exports = {
  createEntityRegistry,
};
