export const normalizeTimestamp = (ts) => {
  if (!ts) return 0;
  return new Date(ts).getTime();
};
