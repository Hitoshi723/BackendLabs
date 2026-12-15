type Paging = { page: number; limit: number; skip: number };

// ?page, ?limit-ийг уншина. Буруу утга бол default: page 1, limit 10, дээд хязгаар 50
export function getPaging(query: { page?: number; limit?: number }): Paging {
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  const limit = Math.min(50, Math.max(1, Math.floor(Number(query.limit)) || 10));
  return { page, limit, skip: (page - 1) * limit };
}

// { data, meta } хариуны meta хэсэг
export function buildMeta({ page, limit }: Pick<Paging, "page" | "limit">, total: number) {
  const pages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    pages,
    hasNext: page < pages,
    hasPrev: page > 1,
  };
}
