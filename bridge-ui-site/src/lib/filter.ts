export interface Entry {
  category: string;
  tags: string[];
  text: string;
}
export interface Filters {
  q: string;
  category: string;
  tag: string;
}

/** 全角・半角、大文字・小文字の違いをなくす */
export const normalize = (value: string) => value.normalize('NFKC').toLowerCase();

export function matches(entry: Entry, filters: Filters): boolean {
  const words = normalize(filters.q).split(/\s+/).filter(Boolean);
  const text = normalize(entry.text);
  return (
    (!filters.category || entry.category === filters.category) &&
    (!filters.tag || entry.tags.includes(filters.tag)) &&
    words.every((word) => text.includes(word))
  );
}

export function paginate(total: number, perPage: number, wanted: number) {
  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(1, Math.trunc(wanted) || 1), pages);
  return { page, pages, start: (page - 1) * perPage, end: page * perPage };
}
