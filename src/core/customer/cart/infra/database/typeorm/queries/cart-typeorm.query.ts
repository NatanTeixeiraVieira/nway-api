import {
  CartItemView,
  CartQuery,
  CartView,
} from '@/core/customer/cart/application/queries/cart.query';
import { CustomerCartItemSchema } from '@/core/customer/cart/infra/database/typeorm/schemas/customer-cart-item.schema';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class CartTypeOrmQuery implements CartQuery {
  constructor(
    @InjectRepository(CustomerCartItemSchema)
    private readonly cartItemRepository: Repository<CustomerCartItemSchema>,
    @InjectRepository(ProductSchema)
    private readonly productRepository: Repository<ProductSchema>,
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

    const items = cartItems.reduce<CartItemView[]>((acc, cartItem) => {
      const product = productsById.get(cartItem.productId);
      if (!product) return acc;

      acc.push({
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
