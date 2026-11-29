import { getPhilippineDateString } from './programStatus.js';

export function withOfficialTermStatus(profile, today = getPhilippineDateString()) {
  if (!profile) return profile;

  const termHasEnded = Boolean(
    profile.term_end &&
    typeof profile.term_end === 'string' &&
    profile.term_end < today
  );

  return termHasEnded
    ? { ...profile, is_active: false }
    : profile;
}
