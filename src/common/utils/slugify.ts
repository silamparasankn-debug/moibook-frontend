/** Convert a member name into a URL slug, e.g. "Jaya Suriya" → "jaya-suriya". */
export function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function memberPath(name: string) {
  return `/member/${slugify(name)}`;
}
