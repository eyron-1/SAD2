import test from 'node:test';
import assert from 'node:assert/strict';
import { withOfficialTermStatus } from '../officialTerm.js';

test('official remains active through the term end date', () => {
  const profile = {
    id: 'official-1',
    is_active: true,
    term_end: '2026-11-30',
  };

  const result = withOfficialTermStatus(profile, '2026-11-30');

  assert.equal(result.is_active, true);
});

test('official becomes inactive after the term end date', () => {
  const profile = {
    id: 'official-1',
    is_active: true,
    term_end: '2026-11-30',
  };

  const result = withOfficialTermStatus(profile, '2026-12-01');

  assert.equal(result.is_active, false);
});
