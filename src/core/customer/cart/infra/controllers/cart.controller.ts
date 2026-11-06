import { AuthContext } from '@/shared/infra/auth/decorators/auth-context.decorator';
import { AddCartItemUseCase } from '@/core/customer/cart/application/usecases/add-item/add-cart-item.usecase';
import { GetCartDeliveryQuoteUseCase } from '@/core/customer/cart/application/usecases/get-delivery-quote/get-cart-delivery-quote.usecase';
import { GetCartUseCase } from '@/core/customer/cart/application/usecases/get-cart/get-cart.usecase';
import { RemoveCartItemUseCase } from '@/core/customer/cart/application/usecases/remove-item/remove-cart-item.usecase';
import { SetCartItemAnswersUseCase } from '@/core/customer/cart/application/usecases/set-item-answers/set-cart-item-answers.usecase';
import { UpdateCartItemQuantityUseCase } from '@/core/customer/cart/application/usecases/update-quantity/update-cart-item-quantity.usecase';
import { AddCartItemDocResponse } from '@/core/customer/cart/infra/decorators/add-cart-item-doc-response.decorator';
import { GetCartDeliveryQuoteDocResponse } from '@/core/customer/cart/infra/decorators/get-cart-delivery-quote-doc-response.decorator';
import { GetCartDocResponse } from '@/core/customer/cart/infra/decorators/get-cart-doc-response.decorator';
import { RemoveCartItemDocResponse } from '@/core/customer/cart/infra/decorators/remove-cart-item-doc-response.decorator';
import { SetCartItemAnswersDocResponse } from '@/core/customer/cart/infra/decorators/set-cart-item-answers-doc-response.decorator';
import { UpdateCartItemQuantityDocResponse } from '@/core/customer/cart/infra/decorators/update-cart-item-quantity-doc-response.decorator';
import { AddCartItemDto } from '@/core/customer/cart/infra/dtos/add-cart-item.dto';
import { GetCartDeliveryQuoteQueryDto } from '@/core/customer/cart/infra/dtos/get-cart-delivery-quote-query.dto';
import { SetCartItemAnswersDto } from '@/core/customer/cart/infra/dtos/set-cart-item-answers.dto';
import { UpdateCartItemQuantityDto } from '@/core/customer/cart/infra/dtos/update-cart-item-quantity.dto';
import { CartDeliveryQuotePresenter } from '@/core/customer/cart/infra/presenters/cart-delivery-quote.presenter';
import { CartPresenter } from '@/core/customer/cart/infra/presenters/cart.presenter';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import {
  Body,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';

@AuthContext('customer')
@Controller('customer/cart')
export class CartController {
  constructor(
    private readonly getCartUseCase: GetCartUseCase,
    private readonly addCartItemUseCase: AddCartItemUseCase,
    private readonly updateCartItemQuantityUseCase: UpdateCartItemQuantityUseCase,
    private readonly removeCartItemUseCase: RemoveCartItemUseCase,
    private readonly setCartItemAnswersUseCase: SetCartItemAnswersUseCase,
    private readonly getCartDeliveryQuoteUseCase: GetCartDeliveryQuoteUseCase,
  ) {}

  @GetCartDocResponse()
  @Get()
  async findCart(): Promise<CartPresenter> {
    const output = await this.getCartUseCase.execute();
    return new CartPresenter(output);
  }

  @AddCartItemDocResponse()
  @HttpCode(HttpStatus.CREATED)
  @Post('/items')
  async addItem(@Body() addCartItemDto: AddCartItemDto): Promise<void> {
    await this.addCartItemUseCase.execute(addCartItemDto);
  }

  @UpdateCartItemQuantityDocResponse()
  @HttpCode(HttpStatus.OK)
  @Patch('/items/:cartItemId/quantity')
  async updateQuantity(
    @Param('cartItemId', ParseUUIDPipe) cartItemId: string,
    @Body() updateCartItemQuantityDto: UpdateCartItemQuantityDto,
  ): Promise<void> {
    await this.updateCartItemQuantityUseCase.execute({
      cartItemId,
      action: updateCartItemQuantityDto.action,
    });
  }

  @RemoveCartItemDocResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('/items/:cartItemId')
  async removeItem(
    @Param('cartItemId', ParseUUIDPipe) cartItemId: string,
  ): Promise<void> {
    await this.removeCartItemUseCase.execute({ cartItemId });
  }

  @SetCartItemAnswersDocResponse()
  @HttpCode(HttpStatus.OK)
  @Put('/items/:cartItemId/custom-field-answers')
  async setItemAnswers(
    @Param('cartItemId', ParseUUIDPipe) cartItemId: string,
    @Body() setCartItemAnswersDto: SetCartItemAnswersDto,
  ): Promise<void> {
    await this.setCartItemAnswersUseCase.execute({
      cartItemId,
      answers: setCartItemAnswersDto.answers,
    });
  }

  @GetCartDeliveryQuoteDocResponse()
  @Get('/delivery-price')
  async getDeliveryQuote(
    @Query() query: GetCartDeliveryQuoteQueryDto,
  ): Promise<CartDeliveryQuotePresenter> {
    const output = await this.getCartDeliveryQuoteUseCase.execute(query);
    return new CartDeliveryQuotePresenter(output);
  }
}
