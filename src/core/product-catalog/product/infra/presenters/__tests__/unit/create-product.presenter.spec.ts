import { ProductOutput } from '@/core/product-catalog/product/application/outputs/product.output';
import { ProductDataBuilder } from '@/core/product-catalog/product/domain/testing/helpers/product-data-builder';
import { CreateProductPresenter } from '@/core/product-catalog/product/infra/presenters/create-product.presenter';

describe('CreateProductPresenter unit tests', () => {
  it('should create a presenter with properties from output', () => {
    const output: ProductOutput = ProductDataBuilder().toJSON();

    const presenter = new CreateProductPresenter(output);

    expect(presenter).toEqual({ id: output.id.value });
  });
});
