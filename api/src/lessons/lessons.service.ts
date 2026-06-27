import {
Injectable,
BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LessonsService {
constructor(
private prisma: PrismaService,
) {}

async create(dto: any) {
const group =
await this.prisma.group.findUnique({
where: {
id: dto.groupId,
},
});


if (!group) {
  throw new BadRequestException(
    'Group not found',
  );
}

return this.prisma.lesson.create({
  data: dto,
  include: {
    group: true,
  },
});


}

async findAll(query: any) {
const page =
Number(query.page) || 1;


const limit =
  Number(query.limit) || 10;

return this.prisma.lesson.findMany({
  skip: (page - 1) * limit,

  take: limit,

  orderBy: {
    date: 'asc',
  },

  include: {
    group: true,
  },
});


}

async findOne(id: string) {
return this.prisma.lesson.findUnique({
where: {
id,
},

  include: {
    group: true,
  },
});


}

async update(
id: string,
dto: any,
) {
return this.prisma.lesson.update({
where: {
id,
},

  data: dto,
});

}

async remove(id: string) {
return this.prisma.lesson.delete({
where: {
id,
},
});
}
}
