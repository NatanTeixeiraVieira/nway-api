import {
  CartItemCustomFieldView,
  CartItemView,
  CartQuery,
  CartView,
} from '@/core/customer/cart/application/queries/cart.query';
import { CustomerCartItemCustomFieldAnswerSchema } from '@/core/customer/cart/infra/database/typeorm/schemas/customer-cart-item-custom-field-answer.schema';
import { CustomerCartItemSchema } from '@/core/customer/cart/infra/database/typeorm/schemas/customer-cart-item.schema';
import { ProductCustomFieldsSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-custom-fields.schema';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

export class CartTypeOrmQuery implements CartQuery {
  constructor(
    @InjectRepository(CustomerCartItemSchema)
    private readonly cartItemRepository: Repository<CustomerCartItemSchema>,
    @InjectRepository(ProductSchema)
    private readonly productRepository: Repository<ProductSchema>,
    @InjectRepository(ProductCustomFieldsSchema)
    private readonly productCustomFieldsRepository: Repository<ProductCustomFieldsSchema>,
    @InjectRepository(CustomerCartItemCustomFieldAnswerSchema)
    private readonly cartItemAnswerRepository: Repository<CustomerCartItemCustomFieldAnswerSchema>,
  ) {}

  async findCartByCustomerId(customerId: Id): Promise<CartView> {
    const cartItems = await this.cartItemRepository.find({
      where: { customerId: customerId.value },
    });

    if (!cartItems.length) {
      return { establishmentId: null, items: [] };
    }

    const productIds = cartItems.map((item) => item.productId);

    const products = await this.productRepository
      .createQueryBuilder('p')
      .select([
        'p.id',
        'p.name',
        'p.price',
        'p.active',
        'p.establishmentId',
        'p.promotionType',
        'p.promotionValue',
        'p.promotionShowOriginal',
        'p.promotionActive',
        'p.promotionStartAt',
        'p.promotionEndAt',
      ])
      .leftJoinAndMapOne(
        'p.mainImage',
        'p.images',
        'img',
        `img.position = (
          SELECT MIN(img2.position)
          FROM product_images img2
          WHERE img2.product_id = p.id
        )`,
      )
      .where('p.id IN (:...productIds)', { productIds })
      .getMany();

    const productsById = new Map(
      products.map((product) => [product.id, product]),
    );

    const customFields = await this.productCustomFieldsRepository.find({
      relations: { options: true, product: true },
      where: { product: { id: In(productIds) } },
    });

    const customFieldsByProductId = new Map<string, typeof customFields>();
    for (const field of customFields) {
      const key = field.product.id;
      const existing = customFieldsByProductId.get(key) ?? [];
      existing.push(field);
      customFieldsByProductId.set(key, existing);
    }

    const cartItemIds = cartItems.map((item) => item.id);
    const answers = cartItemIds.length
      ? await this.cartItemAnswerRepository.find({
          relations: { cartItem: true, customField: true, answerOption: true },
          where: { cartItem: { id: In(cartItemIds) } },
        })
      : [];

    const answersByCartItemId = new Map<
      string,
      CustomerCartItemCustomFieldAnswerSchema[]
    >();
    for (const answer of answers) {
      const key = answer.cartItem.id;
      const existing = answersByCartItemId.get(key) ?? [];
      existing.push(answer);
      answersByCartItemId.set(key, existing);
    }

    const items = cartItems.reduce<CartItemView[]>((acc, cartItem) => {
      const product = productsById.get(cartItem.productId);
      if (!product) return acc;

      const itemAnswers = answersByCartItemId.get(cartItem.id) ?? [];
      const fields = (customFieldsByProductId.get(cartItem.productId) ?? [])
        .slice()
        .sort((a, b) => a.displayOrder - b.displayOrder);

      const itemCustomFields: CartItemCustomFieldView[] = fields.map(
        (field) => {
          const answer = itemAnswers.find(
            (candidate) => candidate.customField.id === field.id,
          );

          return {
            id: field.id,
            label: field.label,
            fieldType: field.fieldType,
            required: field.required,
            displayOrder: field.displayOrder,
            options: [...field.options]
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map((option) => ({
                id: option.id,
                label: option.label,
                displayOrder: option.displayOrder,
              })),
            currentAnswer: answer
              ? {
                  answerText: answer.answerText,
                  answerOptionId: answer.answerOption?.id ?? null,
                }
              : null,
          };
        },
      );

      acc.push({
        id: cartItem.id,
        productId: cartItem.productId,
        name: product.name,
        mainImagePath: product.mainImage?.imagePath ?? null,
        price: product.price,
        promotionType: product.promotionType,
        promotionValue: product.promotionValue,
        promotionShowOriginal: product.promotionShowOriginal,
        promotionActive: product.promotionActive,
        promotionStartAt: product.promotionStartAt,
        promotionEndAt: product.promotionEndAt,
        quantity: cartItem.quantity,
        active: product.active,
        customFields: itemCustomFields,
      });

      return acc;
    }, []);

    return {
      establishmentId: products[0]?.establishmentId ?? null,
      items,
    };
  }

  async findCartEstablishmentId(customerId: Id): Promise<Id | null> {
    const cartItem = await this.cartItemRepository.findOne({
      where: { customerId: customerId.value },
    });

    if (!cartItem) return null;

    const product = await this.productRepository.findOne({
      select: { id: true, establishmentId: true },
      where: { id: cartItem.productId },
    });

    if (!product) return null;

    return Id.ensure(product.establishmentId);
  }
}
