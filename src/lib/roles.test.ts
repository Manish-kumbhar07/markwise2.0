import test from 'node:test';
import assert from 'node:assert/strict';
import { canApproveContent, normalizeWorkspaceRole, WORKSPACE_ROLES } from './roles';

test('normalizeWorkspaceRole preserves recognized roles', () => {
  for (const role of WORKSPACE_ROLES) {
    assert.equal(normalizeWorkspaceRole(role), role);
  }
});

test('normalizeWorkspaceRole maps unrecognized values to a non-approver', () => {
  for (const value of ['UNKNOWN', null, undefined]) {
    const role = normalizeWorkspaceRole(value);
    assert.equal(role, 'VIEWER');
    assert.equal(canApproveContent(role), false);
  }
});
