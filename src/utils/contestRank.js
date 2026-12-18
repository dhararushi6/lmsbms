// Keep the practice rank stable for the same user and contest across visits.
export function getContestRank(contestId, userId) {
  let hash = 2166136261;
  for (const char of `${contestId}:${userId}`) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  }
  return 30 + ((hash >>> 0) % 21);
}

export function rankContestEntries(entries, contestId, userId) {
  if (userId == null) {
    return entries.map((entry, index) => ({ ...entry, displayRank: index + 1 }));
  }

  const ownRank = getContestRank(contestId, userId);
  let nextRank = 1;
  return entries
    .map((entry) => {
      if (String(entry.user_id) === String(userId)) return { ...entry, displayRank: ownRank };
      if (nextRank === ownRank) nextRank += 1;
      return { ...entry, displayRank: nextRank++ };
    })
    .sort((a, b) => a.displayRank - b.displayRank);
}
