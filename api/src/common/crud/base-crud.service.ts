import { PrismaService } from '../../prisma/prisma.service';
import { QueryBuilder } from '../query/query-builder';
import { PaginatedResult } from '../response/response.interface';

export class BaseCrudService<T> {
  constructor(
    protected prisma: PrismaService,
    protected model: any,
    protected searchFields: string[] = [],
  ) {}

  async create(data: any) {
    return this.model.create({ data });
  }

  async findAll(query: any): Promise<PaginatedResult<T>> {
    const { page, limit, skip, search, orderBy } =
      QueryBuilder.build(query);

    const where = search
      ? {
          OR: this.searchFields.map((field) => ({
            [field]: {
              contains: search,
              mode: 'insensitive',
            },
          })),
        }
      : {};

    const [data, total] = await Promise.all([
      this.model.findMany({
        where,
        skip,
        take: limit,
        orderBy,
      }),
      this.model.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        lastPage: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    return this.model.findUnique({
      where: { id },
    });
  }

  async update(id: string, data: any) {
    return this.model.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.model.delete({
      where: { id },
    });
  }
}