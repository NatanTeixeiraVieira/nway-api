type MetaOutput = {
  totalItems: number;
};

export type FindAllOutput<T> = {
  items: T[];
  meta: MetaOutput;
};

export class FindAllOutputMapper {
  static toOutput<T>(items: T[], totalItems: number): FindAllOutput<T> {
    return {
      items: items,
      meta: {
        totalItems,
      },
    };
  }
}
