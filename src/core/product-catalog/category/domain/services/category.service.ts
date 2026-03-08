import { Category } from '@/core/product-catalog/category/domain/entities/category.aggregate';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { Id } from '@/shared/domain/vos/id.vo';

export type ReorderCategoriesListCommand = {
  items: {
    category: Category;
    position: number;
  }[];
  updatedBy: Id;
};

export class CategoryService {
  static reorder(props: ReorderCategoriesListCommand): Category[] {
    const errors: (string | { [key: string]: string[] })[] = [];

    const proposedPositions = props.items.map((i) => i.position);

    const duplicates = this.getDuplicateNumbers(proposedPositions);

    if (duplicates.length > 0) {
      errors.push({
        positions: duplicates.map((p) => `Position ${p} is duplicated`),
      });
    }

    if (errors.length > 0) {
      throw new EntityValidationError(errors);
    }

    return props.items.map(({ category, position }) => {
      category.reorder({ position, updatedBy: props.updatedBy });
      return category;
    });
  }

  private static getDuplicateNumbers(numbers: number[]): number[] {
    const seen = new Set<number>();
    const duplicates = new Set<number>();

    for (const n of numbers) {
      if (seen.has(n)) duplicates.add(n);
      else seen.add(n);
    }

    return [...duplicates];
  }
}
