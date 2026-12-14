/** 核对表服务端分页：默认每页 50，与 server/main.go GET /api/clients/{cid} 默认对齐，可由页脚选择器调。 */
export const REVIEW_PAGE_SIZE = 50;

export function reviewTotalPages(rowCount, pageSize = REVIEW_PAGE_SIZE) {
  const total = Math.max(0, Number(rowCount) || 0);
  const size = Number(pageSize) > 0 ? Number(pageSize) : REVIEW_PAGE_SIZE;
  if (total === 0) return 1;
  return Math.ceil(total / size);
}

export function reviewPagerLabel(page, rowCount, pageSize = REVIEW_PAGE_SIZE) {
  const current = Math.max(1, Number(page) || 1);
  const totalPages = reviewTotalPages(rowCount, pageSize);
  const total = Math.max(0, Number(rowCount) || 0);
  return `第 ${current} / ${totalPages} 页 · 共 ${total} 笔`;
}

export function reviewCanNext(page, rowCount, pageSize = REVIEW_PAGE_SIZE) {
  const size = Number(pageSize) > 0 ? Number(pageSize) : REVIEW_PAGE_SIZE;
  return Math.max(1, Number(page) || 1) * size < Math.max(0, Number(rowCount) || 0);
}
