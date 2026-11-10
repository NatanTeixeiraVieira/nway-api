import { DeliveryPriceModule } from '@/core/order/delivery-price/infra/delivery-price-module.module';
// import { Providers } from '@/shared/application/constants/providers';
// import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { AuthGuard } from '@/shared/infra/auth/guards/auth.guard';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { EnvConfigModule } from '@/shared/infra/env-config/env-config.module';
import { EventsModule } from '@/shared/infra/events/events.module';
import { HttpContextInterceptor } from '@/shared/infra/interceptors/http-context.interceptor';
import { CnpjModule } from '@/shared/infra/services/cnpj/cnpj-service.module';
import { HttpModule } from '@/shared/infra/services/http/http.module';
import { MailServiceModule } from '@/shared/infra/services/mail/mail.module';
import { PostalCodeModule } from '@/shared/infra/services/postal-code/postal-code.module';
// import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { BillingModule } from './core/billing/infra/billing.module';
import { CartModule } from './core/customer/cart/infra/cart.module';
import { CustomerAddressesModule } from './core/customer/customer-addresses/infra/customer-addresses.module';
import { FavoriteModule } from './core/customer/favorite/infra/favorite.module';
import { CustomerModule } from './core/customer/profile/infra/customer.module';
import { CollaboratorModule } from './core/establishment/collaborator/infra/collaborator.module';
import { EstablishmentModule } from './core/establishment/company/infra/establishment.module';
import { FunctionalityModule } from './core/establishment/functionality/infra/functionality.module';
import { EditLockModule } from './core/establishment/edit-lock/infra/edit-lock.module';
import { RoleModule } from './core/establishment/role/infra/role.module';
import { OrderModule } from './core/order/order/infra/order.module';
import { SuperAdminAuthModule } from './core/super-admin/auth/infra/super-admin-auth.module';
import { SuperAdminEstablishmentModule } from './core/super-admin/establishment/infra/establishment.module';
import { PaymentMethodModule } from './core/order/payment-method/infra/payment-method.module';
import { StatusModule } from './core/order/status/infra/status.module';
import { PageModule } from './core/personalization/page/infra/page.module';
import { CategoryModule } from './core/product-catalog/category/infra/category.module';
import { ProductModule } from './core/product-catalog/product/infra/product.module';
import { ProductReviewModule } from './core/product-catalog/product-review/infra/product-review.module';
import { ReferenceModule } from './core/reference/infra/reference.module';
import { AuthModule } from './shared/infra/auth/auth.module';
import { LoggedUserModule } from './shared/infra/auth/services/logged-user/logged-user.module';
import { CookiesModule } from './shared/infra/services/cookies/cookies.module';
import { PaymentModule } from './shared/infra/services/payment/payment.module';
import { StorageModule } from './shared/infra/services/storage/storage.module';
import { AppController } from './app.controller';

@Module({
  controllers: [AppController],
  imports: [
    CustomerModule,
    CustomerAddressesModule,
    CartModule,
    FavoriteModule,
    DeliveryPriceModule,
    PaymentMethodModule,
    StatusModule,
    OrderModule,
    PageModule,
    FunctionalityModule,
    StorageModule,
    ProductModule,
    ProductReviewModule,
    LoggedUserModule,
    CategoryModule,
    CookiesModule,
    BillingModule,
    PaymentModule,
    ReferenceModule,
    RoleModule,
    EditLockModule,
    HttpModule,
    EnvConfigModule,
    CnpjModule,
    PostalCodeModule,
    MailServiceModule,
    DatabaseModule,
    EstablishmentModule,
    EventsModule,
    // Disabled: nothing publishes to or consumes from the broker yet.
    // RabbitMQModule.forRootAsync({
    //   useFactory: (envConfigService: EnvConfigService) => ({
    //     uri: envConfigService.getRabbitMQUri(),
    //   }),
    //   inject: [Providers.ENV_CONFIG_SERVICE],
    // }),
    CollaboratorModule,
    SuperAdminAuthModule,
    SuperAdminEstablishmentModule,
    AuthModule,
    ScheduleModule.forRoot(),
    // Global baseline. Individual auth endpoints tighten this with
    // @Throttle; the Stripe webhook opts out with @SkipThrottle, since its
    // caller is Stripe's retry machinery, not a user.
    ThrottlerModule.forRoot([{ name: 'default', ttl: 60000, limit: 120 }]),
  ],
  providers: [
    // Order matters: throttling runs first so an unauthenticated flood is
    // rejected before AuthGuard spends a DB round-trip on it.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: AuthGuard },
    {
      provide: APP_INTERCEPTOR,
      useClass: HttpContextInterceptor,
    },
  ],
})
export class AppModule {}
