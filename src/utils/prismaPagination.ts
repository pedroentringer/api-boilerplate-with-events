import { PaginationRequest } from '@/plugins/pagination/pagination.schema';

interface PrismaPagination {
  skip: number;
  take: number;
}
export const prismaPagination = (pagination: PaginationRequest): PrismaPagination => {
  const dbPage = pagination.page - 1;

  return {
    skip: dbPage * pagination.perPage,
    take: pagination.perPage,
  };
};
