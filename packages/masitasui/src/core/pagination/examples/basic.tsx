import { useState } from 'react';
import { Pagination } from '../pagination';

export default function PaginationBasicExample() {
  const [page, setPage] = useState(4);
  return <Pagination page={page} totalPages={12} onPageChange={setPage} />;
}
