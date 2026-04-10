import { Category } from '@/core/product-catalog/category/domain/entities/category.aggregate';
import { CategoryRepository } from '@/core/product-catalog/category/domain/repositories/category.repository';
import { CategoryTypeOrmRepositoryMapper } from '@/core/product-catalog/category/infra/database/typeorm/repositories/category-typeorm-repository.mapper';
import { CategoryProductsSchema } from '@/core/product-catalog/category/infra/database/typeorm/schemas/category-products.schema';
import { CategorySchema } from '@/core/product-catalog/category/infra/database/typeorm/schemas/category.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsRelations, In, Repository } from 'typeorm';

export class CategoryTypeOrmRepository implements CategoryRepository {
  constructor(
    @InjectRepository(CategorySchema)
    private readonly categoryRepository: Repository<CategorySchema>,
    @InjectRepository(CategoryProductsSchema)
    private readonly categoryProductsRepository: Repository<CategoryProductsSchema>,
  ) {}

  async findByIds(ids: Id[], establishmentId: Id): Promise<Category[]> {
    const categorySchema = await this.categoryRepository.find({
      where: {
        id: In(ids.map(({ value }) => value)),
        establishmentId: establishmentId.value,
      },
      relations: this.getRelations(),
    });

    return CategoryTypeOrmRepositoryMapper.toEntityList(categorySchema);
  }

  async findById(id: Id, establishmentId: Id): Promise<Category | null> {
    const categorySchema = await this.categoryRepository.findOne({
      where: { id: id.value, establishmentId: establishmentId.value },
      relations: this.getRelations(),
    });

    if (!categorySchema) return null;

    return CategoryTypeOrmRepositoryMapper.toEntity(categorySchema);
  }

  async existsByNameAndEstablishmentId(
    name: string,
    establishmentId: Id,
  ): Promise<boolean> {
    return await this.categoryRepository.existsBy({
      name,
      establishmentId: establishmentId.value,
    });
  }

  async findLastPositionByEstablishment(
    establishmentId: Id,
  ): Promise<Category | null> {
    const categorySchema = await this.categoryRepository.findOne({
      relations: this.getRelations(),
      where: { establishmentId: establishmentId.value },
      order: { position: 'DESC' },
    });

    if (!categorySchema) return null;

    return CategoryTypeOrmRepositoryMapper.toEntity(categorySchema);
  }

  async create(aggregate: Category): Promise<void> {
    const categorySchema = CategoryTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.categoryRepository.save(categorySchema);
  }

  async update(aggregate: Category): Promise<void> {
    const categorySchema = CategoryTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.categoryRepository.save(categorySchema);
  }

  async bulkUpdate(aggregates: Category[]): Promise<void> {
    const categoriesSchemas =
      CategoryTypeOrmRepositoryMapper.toSchemaList(aggregates);

    await this.categoryRepository.save(categoriesSchemas);
  }

  async delete(aggregate: Category): Promise<void> {
    const categorySchema = CategoryTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.categoryRepository.update(
      { id: categorySchema.id },
      { deletedBy: categorySchema.deletedBy },
    );

    await this.categoryRepository.softRemove(categorySchema);
  }

  async deleteCategoryProductsByProductId(productId: Id): Promise<void> {
    await this.categoryProductsRepository.delete({
      product: { id: productId.value },
    });
  }

  private getRelations(): FindOptionsRelations<CategorySchema> {
    return {
      categoryProducts: {
        product: true,
      },
      createdBy: true,
      updatedBy: true,
      deletedBy: true,
    };
  }
}
