const applyPagination = (list, page = 1, limit = 20) => {
  const p = Math.max(1, parseInt(page, 10));
  const l = Math.max(1, parseInt(limit, 10));
  const startIndex = (p - 1) * l;
  const endIndex = p * l;
  const results = list.slice(startIndex, endIndex);

  return {
    data: results,
    meta: {
      page: p,
      limit: l,
      total: list.length,
    },
  };
};

module.exports = applyPagination;
