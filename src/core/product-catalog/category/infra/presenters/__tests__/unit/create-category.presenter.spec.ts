import { CategoryOutput } from '@/core/product-catalog/category/application/outputs/category.output';
import { CategoryDataBuilder } from '@/core/product-catalog/category/domain/testing/helpers/category-data-builder';
import { CreateCategoryPresenter } from '@/core/product-catalog/category/infra/presenters/create-category.presenter';

describe('CreateCategoryPresenter unit tests', () => {
  it('should create a presenter with properties from output', () => {
    const output: CategoryOutput = CategoryDataBuilder().toJSON();

    const presenter = new CreateCategoryPresenter(output);

    expect(presenter).toEqual({ id: output.id.value });
  });
});
