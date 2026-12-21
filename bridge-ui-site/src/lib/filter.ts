export interface Entry {
  themes: string[];
  text: string;
}
export interface Filters {
  q: string;
  theme: string;
}

/** 全角・半角、大文字・小文字の違いをなくす */
export const normalize = (value: string) => value.normalize('NFKC').toLowerCase();

export function matches(entry: Entry, filters: Filters): boolean {
  const words = normalize(filters.q).split(/\s+/).filter(Boolean);
  const text = normalize(entry.text);
  return (
    (!filters.theme || entry.themes.includes(filters.theme)) &&
    words.every((word) => text.includes(word))
  );
}

export function paginate(total: number, perPage: number, wanted: number) {
  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(1, Math.trunc(wanted) || 1), pages);
  return { page, pages, start: (page - 1) * perPage, end: page * perPage };
}
