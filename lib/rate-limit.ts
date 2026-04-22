type Bucket = {
  count: number;
  reset: number;
};

const buckets = new Map<string, Bucket>();

export const rateLimit = (key: string, limit = 5, windowMs = 10 * 60 * 1000) => {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || now > existing.reset) {
    const next = { count: 1, reset: now + windowMs };
    buckets.set(key, next);
    return { allowed: true, remaining: limit - 1, reset: next.reset };
  }

  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, reset: existing.reset };
  }

  existing.count += 1;
  return { allowed: true, remaining: limit - existing.count, reset: existing.reset };
};

