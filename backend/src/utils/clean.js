const BLOCKED = ['_id', '__v', 'createdAt', 'updatedAt'];

// Empty strings ko hata deta hai (ObjectId / Number cast errors se bachne ke liye).
// Update me empty value => undefined, taaki field unset ho jaye.
export const cleanBody = (body = {}, { forUpdate = false } = {}) => {
  const out = {};
  for (const [key, value] of Object.entries(body)) {
    if (BLOCKED.includes(key)) continue;
    if (value === '' || value === null) {
      if (forUpdate) out[key] = undefined;
      continue;
    }
    out[key] = value;
  }
  return out;
};
