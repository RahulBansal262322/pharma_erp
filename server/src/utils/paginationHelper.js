function getPagination(query) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

function getPaginationData(totalItems, page, limit) {
  const totalPages = Math.ceil(totalItems / limit);
  return { page, limit, totalItems, totalPages };
}

module.exports = { getPagination, getPaginationData };
