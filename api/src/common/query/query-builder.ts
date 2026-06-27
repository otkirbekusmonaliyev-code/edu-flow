export class QueryBuilder {
  static build(query: any) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const search = query.search;
    const sortBy = query.sortBy || 'createdAt';
    const order = query.order === 'asc' ? 'asc' : 'desc';

    return {
      page,
      limit,
      skip,
      search,
      orderBy: {
        [sortBy]: order,
      },
    };
  }
}