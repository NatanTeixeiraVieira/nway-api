import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { config } from 'dotenv';

config({ path: path.join(__dirname, '../.env.test') });

import {
  initializeTransactionalContext,
  StorageDriver,
} from 'typeorm-transactional';
import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { AppModule } from '@/app.module';
import { Providers } from '@/shared/application/constants/providers';
import { EstablishmentProviders } from '@/core/establishment/company/application/constants/providers';
import { CollaboratorProviders } from '@/core/establishment/collaborator/application/constants/providers';
import { CustomerProviders } from '@/core/customer/profile/application/constants/providers';
import { CustomerAddressProviders } from '@/core/customer/customer-addresses/application/constants/providers';
import { ProductProviders } from '@/core/product-catalog/product/application/constants/providers';
import { DeliveryPriceProviders } from '@/core/order/delivery-price/application/constants/providers';
import { PaymentMethodProviders } from '@/core/order/payment-method/application/constants/providers';
import { StatusProviders } from '@/core/order/status/application/constants/providers';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { Payer } from '@/core/establishment/company/domain/vos/payer.vo';
import { WeekdaysMapper } from '@/core/establishment/company/domain/vos/weekday.vo';
import { ProductDataBuilder } from '@/core/product-catalog/product/domain/testing/helpers/product-data-builder';
import { Slug } from '@/core/establishment/company/domain/vos/slug.vo';
import { Cnpj } from '@/shared/domain/vos/cnpj.vo';
import { Address } from '@/shared/domain/vos/address.vo';
import { PostalCode } from '@/shared/domain/vos/postal-code.vo';
import { Id } from '@/shared/domain/vos/id.vo';
import { Email } from '@/shared/domain/vos/email.vo';
import { Customer } from '@/core/customer/profile/domain/entities/customer.aggregate';
import { CustomerAddress } from '@/core/customer/customer-addresses/domain/entities/customer-address.aggregate';
import { DeliveryPrice } from '@/core/order/delivery-price/domain/entities/delivery-price.aggregate';
import { PaymentMethod } from '@/core/order/payment-method/domain/entities/payment-method.aggregate';
import { Status } from '@/core/order/status/domain/entities/status.aggregate';
import { Promotion } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import type { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import type { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import type { RegisterCollaboratorService } from '@/core/establishment/collaborator/application/services/register-collaborator.service';
import type { ActivateCollaboratorAdminService } from '@/core/establishment/collaborator/application/services/activate-collaborator.service';
import type { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import type { CustomerAddressRepository } from '@/core/customer/customer-addresses/domain/repositories/customer-address.repository';
import type { ProductRepository } from '@/core/product-catalog/product/domain/repositories/product.repository';
import type { DeliveryPriceRepository } from '@/core/order/delivery-price/domain/repositories/delivery-price.repository';
import type { PaymentMethodRepository } from '@/core/order/payment-method/domain/repositories/payment-method.repository';
import type { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import type { CityQuery } from '@/shared/application/queries/city.query';
import type { PlanQuery } from '@/shared/application/queries/plan.query';
import type { AuthService } from '@/shared/application/auth/services/auth.service';
import type { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { ConflictError } from '@/shared/application/errors/conflict-error';

const E2E_PASSWORD = 'E2ePassword123!';
const BASELINE_OUTPUT_PATH = path.join(
  __dirname,
  '../../nway/e2e/.auth/baseline.json',
);

function buildValidCnpj(base12: string): string {
  const weightsFirst = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const weightsSecond = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

  const calc = (digits: string, weights: number[]) => {
    const sum = digits
      .split('')
      .reduce((acc, digit, i) => acc + Number(digit) * weights[i], 0);
    const remainder = sum % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  };

  const firstDigit = calc(base12, weightsFirst);
  const withFirst = base12 + firstDigit;
  const secondDigit = calc(withFirst, weightsSecond);

  return withFirst + secondDigit;
}

type EstablishmentSeed = {
  key: 'a' | 'b' | 'c' | 'd';
  slug: string;
  name: string;
  cnpjBase: string;
  collaboratorEmail: string;
  // A second collaborator of the same establishment, for flows about two
  // people working on the same data (e.g. the edit lock).
  secondCollaboratorEmail?: string;
};

type CustomerSeed = {
  key: '1' | '2' | '3';
  email: string;
  name: string;
  address: {
    postalCode: string;
    street: string;
    neighborhood: string;
    cityName: string;
    uf: string;
  } | null;
};

const ESTABLISHMENTS: EstablishmentSeed[] = [
  {
    key: 'a',
    slug: 'e2e-establishment-a',
    name: 'E2E Establishment A',
    cnpjBase: '112223330001',
    collaboratorEmail: 'e2e-establishment-a@nway.test',
    secondCollaboratorEmail: 'e2e-establishment-a-2@nway.test',
  },
  {
    key: 'b',
    slug: 'e2e-establishment-b',
    name: 'E2E Establishment B',
    cnpjBase: '112223330002',
    collaboratorEmail: 'e2e-establishment-b@nway.test',
  },
  {
    // Dedicated to the suspension-cascade spec — never shared with other
    // specs, so cascading-cancel every one of its active orders can't
    // interfere with anything else running in parallel.
    key: 'c',
    slug: 'e2e-establishment-c',
    name: 'E2E Establishment C',
    cnpjBase: '112223330003',
    collaboratorEmail: 'e2e-establishment-c@nway.test',
  },
  {
    // Dedicated to the self-deactivation characterization spec — that
    // endpoint permanently deactivates the establishment, so it can never
    // share an establishment with any other spec.
    key: 'd',
    slug: 'e2e-establishment-d',
    name: 'E2E Establishment D',
    cnpjBase: '112223330004',
    collaboratorEmail: 'e2e-establishment-d@nway.test',
  },
];

const CUSTOMERS: CustomerSeed[] = [
  {
    key: '1',
    email: 'e2e-customer-1@nway.test',
    name: 'E2E Customer One',
    // Same postal code as both establishments — distance ≈ 0km, always
    // within the narrowest delivery-price tier. Used by checkout/cart
    // specs that need a working, in-range default address.
    address: {
      postalCode: '01310100',
      street: 'Avenida Paulista',
      neighborhood: 'Centro',
      cityName: 'São Paulo',
      uf: 'SP',
    },
  },
  {
    key: '2',
    email: 'e2e-customer-2@nway.test',
    name: 'E2E Customer Two',
    // Deliberately far from both establishments (a different state
    // entirely, ~360km away) — always beyond every seeded delivery-price
    // tier. Used by the freight "no coverage available" boundary case.
    // Customer 2 is otherwise only used for authorization checks that
    // don't depend on its address, so this doesn't collide with other
    // specs.
    address: {
      postalCode: '20040020',
      street: 'Avenida Rio Branco',
      neighborhood: 'Centro',
      cityName: 'Rio de Janeiro',
      uf: 'RJ',
    },
  },
  {
    key: '3',
    email: 'e2e-customer-3@nway.test',
    name: 'E2E Customer Three',
    // No address on purpose: first-order checkout, where freight is quoted
    // from the postal code typed into the form.
    address: null,
  },
];

// Radius tiers with a deliberate coverage gap: nothing beyond 10km, so an
// address further away exercises "no covering tier" (create-order.usecase.ts
// / cart-delivery-quote.service.ts).
const DELIVERY_PRICE_TIERS = [
  { radiusKm: 5, price: 5.9 },
  { radiusKm: 10, price: 9.9 },
];

type EstablishmentResult = {
  id: string;
  slug: string;
  isNew: boolean;
  collaboratorId: Id;
};

async function seedEstablishment(
  seed: EstablishmentSeed,
  deps: {
    establishmentQuery: EstablishmentQuery;
    establishmentRepository: EstablishmentRepository;
    registerCollaboratorService: RegisterCollaboratorService;
    activateCollaboratorAdminService: ActivateCollaboratorAdminService;
    dataSource: DataSource;
    cityId: Id;
    planId: Id;
    uow: UnitOfWork;
  },
): Promise<EstablishmentResult> {
  const existing = await deps.establishmentQuery.findBySlug(seed.slug);

  if (existing) {
    console.log(`[seed] establishment "${seed.slug}" already exists, skipping`);
    // A pre-existing establishment is assumed fully seeded (catalog
    // included) from a prior run — its collaborator already has a working
    // login, we just don't need its id here since nothing downstream in
    // this run creates catalog rows under it.
    return {
      id: existing.id,
      slug: seed.slug,
      isNew: false,
      collaboratorId: new Id(),
    };
  }

  const establishmentId = randomUUID();

  const establishment = EstablishmentDataBuilder({
    id: establishmentId,
    name: seed.name,
    slug: Slug.ensure(seed.slug),
    cnpj: Cnpj.ensure(buildValidCnpj(seed.cnpjBase)),
    active: true,
    payer: new Payer({ name: seed.name, email: new Email('payer@nway.com') }),
    nextDueDate: new Date(Date.now() + 30 * 86_400_000),
    planId: deps.planId,
    address: Address.ensure({
      postalCode: PostalCode.ensure('01310100'),
      neighborhood: 'Centro',
      street: 'Avenida Paulista',
      streetNumber: '1000',
      cityId: deps.cityId,
    }),
  });

  if (establishment.hasErrors()) {
    throw new Error(
      `[seed] invalid establishment "${seed.slug}": ${JSON.stringify(establishment.notification.toJSON())}`,
    );
  }

  let collaboratorId: Id | null = null;

  await deps.uow.do(async () => {
    await deps.establishmentRepository.create(establishment);

    try {
      collaboratorId = await deps.registerCollaboratorService.register({
        establishmentId: establishment.id,
        name: `${seed.name} Admin`,
        email: seed.collaboratorEmail,
        password: E2E_PASSWORD,
      });
    } catch (error) {
      if (error instanceof ConflictError) {
        console.log(
          `[seed] collaborator "${seed.collaboratorEmail}" already exists, skipping`,
        );
        return;
      }
      throw error;
    }

    // Newly registered collaborators start inactive pending email
    // verification — a real signup activates via the emailed code
    // (checkEmail, which sets email_verified) and is separately flagged
    // active by ActivateCollaboratorAdminService (which also flips
    // Keycloak's `enabled`). isCollaboratorEnabled requires both
    // (collaborator-status.ts), so skip the code exchange and set
    // email_verified directly — this is what checkEmail() would have set
    // it to on success.
    await deps.activateCollaboratorAdminService.activate({
      establishmentId: establishment.id,
    });
    await deps.dataSource.query(
      `UPDATE collaborators SET email_verified = now() WHERE email = $1`,
      [seed.collaboratorEmail],
    );

    for (const weekdayId of Object.keys(WeekdaysMapper)) {
      establishment.addOpeningHour({
        addedBy: collaboratorId!,
        weekdayId,
        startDate: '00:00:00',
        endDate: '23:59:59',
      });
    }

    if (establishment.hasErrors()) {
      throw new Error(
        `[seed] invalid opening hours for "${seed.slug}": ${JSON.stringify(establishment.notification.toJSON())}`,
      );
    }

    await deps.establishmentRepository.update(establishment);
  });

  console.log(`[seed] created establishment "${seed.slug}"`);

  return {
    id: establishment.id.value,
    slug: seed.slug,
    isNew: true,
    collaboratorId: collaboratorId ?? new Id(),
  };
}

async function seedSecondCollaborator(
  establishmentId: string,
  seed: EstablishmentSeed & { secondCollaboratorEmail: string },
  deps: {
    registerCollaboratorService: RegisterCollaboratorService;
    authServiceEstablishment: AuthService;
    dataSource: DataSource;
  },
): Promise<void> {
  try {
    await deps.registerCollaboratorService.register({
      establishmentId: Id.ensure(establishmentId),
      name: `${seed.name} Second Collaborator`,
      email: seed.secondCollaboratorEmail,
      password: E2E_PASSWORD,
    });
  } catch (error) {
    if (error instanceof ConflictError) {
      console.log(
        `[seed] collaborator "${seed.secondCollaboratorEmail}" already exists, skipping`,
      );
      return;
    }
    throw error;
  }

  // Same activation the admin collaborator gets in seedEstablishment, done
  // by hand: ActivateCollaboratorAdminService only looks up the admin.
  await deps.dataSource.query(
    `UPDATE collaborators SET active = true, email_verified = now() WHERE email = $1`,
    [seed.secondCollaboratorEmail],
  );
  await deps.authServiceEstablishment.activateAuthUser(
    seed.secondCollaboratorEmail,
  );
}

async function seedCatalog(
  establishment: EstablishmentResult,
  deps: {
    productRepository: ProductRepository;
    deliveryPriceRepository: DeliveryPriceRepository;
    paymentMethodRepository: PaymentMethodRepository;
    statusRepository: StatusRepository;
    uow: UnitOfWork;
  },
) {
  const establishmentId = Id.ensure(establishment.id);
  const createdBy = establishment.collaboratorId;

  // ProductDataBuilder defaults canBeReviewed to a random faker boolean —
  // pinned to true everywhere here so review/rating specs are
  // deterministic (only productA's review spec cares, but leaving any of
  // these random would be a latent flake).
  const productA = ProductDataBuilder({
    establishmentId,
    name: 'E2E Product 1',
    price: 25,
    active: true,
    canBeReviewed: true,
    promotion: null,
    audit: {
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy,
      updatedBy: createdBy,
    },
  });
  const productB = ProductDataBuilder({
    establishmentId,
    name: 'E2E Product 2',
    price: 40,
    active: true,
    canBeReviewed: true,
    promotion: null,
    audit: {
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy,
      updatedBy: createdBy,
    },
  });

  // computeActivePromotion (compute-active-promotion.ts) compares at UTC
  // day granularity, not exact timestamps — so "does an expired promotion
  // get correctly ignored, independently, at both the cart-display and
  // order-creation call sites" is testable with two statically-dated
  // fixtures, without needing runtime timing control. See
  // promotion-price-drift.spec.ts's own docstring for why this replaced
  // an earlier "watch it expire mid-test" design (the admin product
  // endpoints require a real image upload, which ruled out mutating a
  // promotion via API at precise test-time).
  const now = new Date();
  const daysFromNow = (days: number) =>
    new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  const promoActiveProduct = ProductDataBuilder({
    establishmentId,
    name: 'E2E Promo Product Active',
    price: 100,
    active: true,
    promotion: new Promotion({
      type: 'percent',
      value: 20,
      showOriginal: true,
      startAt: daysFromNow(-30),
      endAt: daysFromNow(30),
      active: true,
    }),
    audit: {
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy,
      updatedBy: createdBy,
    },
  });
  const promoExpiredProduct = ProductDataBuilder({
    establishmentId,
    name: 'E2E Promo Product Expired',
    price: 100,
    active: true,
    promotion: new Promotion({
      type: 'percent',
      value: 20,
      showOriginal: true,
      startAt: daysFromNow(-60),
      endAt: daysFromNow(-1),
      active: true,
    }),
    audit: {
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy,
      updatedBy: createdBy,
    },
  });

  const activePaymentMethod = PaymentMethod.create({
    establishmentId,
    name: 'Cartão de Crédito',
    code: 'credit_card',
    createdBy,
  });

  const inactivePaymentMethod = PaymentMethod.create({
    establishmentId,
    name: 'PIX',
    code: 'pix',
    createdBy,
  });
  inactivePaymentMethod.changeActivation({
    active: false,
    updatedBy: createdBy,
  });

  // default a new order lands in; final status = "delivered"). Without
  // them, create-order.usecase.ts's findSystemStatusByEstablishmentId
  // lookup fails and no order can ever be created — replicated here since
  // this script bypasses that use case entirely.
  const systemStatus = Status.createSystemStatus({
    establishmentId,
    name: 'Pedido Confirmado',
    description: 'Seu pedido foi confirmado',
    color: '#0EA5E9',
    allowCancellation: true,
    createdBy,
  });
  const finalStatus = Status.createFinalStatus({
    establishmentId,
    name: 'Entregue',
    description: 'Seu pedido foi entregue',
    color: '#22C55E',
    allowCancellation: false,
    createdBy,
  });

  const nonCancellableStatus = Status.create({
    establishmentId,
    name: 'Em preparo',
    description: 'Pedido em preparo, não pode mais ser cancelado',
    color: '#F97316',
    allowCancellation: false,
    createdBy,
  });

  if (
    productA.hasErrors() ||
    productB.hasErrors() ||
    promoActiveProduct.hasErrors() ||
    promoExpiredProduct.hasErrors()
  ) {
    throw new Error(`[seed] invalid product for "${establishment.slug}"`);
  }
  if (activePaymentMethod.hasErrors() || inactivePaymentMethod.hasErrors()) {
    throw new Error(
      `[seed] invalid payment method for "${establishment.slug}"`,
    );
  }
  if (
    systemStatus.hasErrors() ||
    finalStatus.hasErrors() ||
    nonCancellableStatus.hasErrors()
  ) {
    throw new Error(`[seed] invalid status for "${establishment.slug}"`);
  }

  const catalogResult: { deliveryPriceId?: string } = {};

  await deps.uow.do(async () => {
    await deps.productRepository.create(productA);
    await deps.productRepository.create(productB);
    await deps.productRepository.create(promoActiveProduct);
    await deps.productRepository.create(promoExpiredProduct);
    await deps.paymentMethodRepository.create(activePaymentMethod);
    await deps.paymentMethodRepository.create(inactivePaymentMethod);
    await deps.statusRepository.create(systemStatus);
    await deps.statusRepository.create(finalStatus);
    await deps.statusRepository.create(nonCancellableStatus);

    const deliveryPriceIds: string[] = [];
    for (const tier of DELIVERY_PRICE_TIERS) {
      const deliveryPrice = DeliveryPrice.create({
        establishmentId,
        radiusKm: tier.radiusKm,
        price: tier.price,
        createdBy,
      });
      await deps.deliveryPriceRepository.create(deliveryPrice);
      deliveryPriceIds.push(deliveryPrice.id.value);
    }

    catalogResult.deliveryPriceId = deliveryPriceIds[0];
  });

  console.log(`[seed] seeded catalog for "${establishment.slug}"`);

  return {
    ...catalogResult,
    productId: productA.id.value,
    secondProductId: productB.id.value,
    promoActiveProductId: promoActiveProduct.id.value,
    promoExpiredProductId: promoExpiredProduct.id.value,
    activePaymentMethodId: activePaymentMethod.id.value,
    inactivePaymentMethodId: inactivePaymentMethod.id.value,
    finalStatusId: finalStatus.id.value,
    nonCancellableStatusId: nonCancellableStatus.id.value,
  };
}

async function seedCustomer(
  seed: CustomerSeed,
  deps: {
    customerRepository: CustomerRepository;
    customerAddressRepository: CustomerAddressRepository;
    authServiceCustomer: AuthService;
    cityQuery: CityQuery;
    uow: UnitOfWork;
  },
) {
  const alreadyExists = await deps.customerRepository.existsByEmail(seed.email);

  if (alreadyExists) {
    const existing = await deps.customerRepository.findByEmail(
      Email.ensure(seed.email),
    );
    console.log(`[seed] customer "${seed.email}" already exists, skipping`);
    return { id: existing!.id.value, addressId: null };
  }

  const customer = Customer.register({ name: seed.name, email: seed.email });

  if (customer.hasErrors()) {
    throw new Error(
      `[seed] invalid customer "${seed.email}": ${JSON.stringify(customer.notification.toJSON())}`,
    );
  }

  // Customer.register() leaves emailVerified null, same as a real signup
  // before the verification link is clicked — CustomerLoginUseCase gates
  // login on it, so an e2e customer that skips this can never log in.
  const verificationToken = randomUUID();
  customer.requestEmailVerification(verificationToken);
  customer.confirmEmailVerification(verificationToken);

  if (customer.hasErrors()) {
    throw new Error(
      `[seed] failed to verify email for "${seed.email}": ${JSON.stringify(customer.notification.toJSON())}`,
    );
  }

  const address = seed.address
    ? await buildCustomerAddress(
        seed,
        seed.address,
        customer.id,
        deps.cityQuery,
      )
    : null;

  await deps.uow.do(async () => {
    await deps.customerRepository.create(customer);
    if (address) await deps.customerAddressRepository.create(address);
    await deps.authServiceCustomer.createAuthUser({
      email: seed.email,
      enabled: true,
      emailVerified: true,
      password: E2E_PASSWORD,
    });
  });

  console.log(`[seed] created customer "${seed.email}"`);
  return { id: customer.id.value, addressId: address?.id.value ?? null };
}

async function buildCustomerAddress(
  seed: CustomerSeed,
  seedAddress: NonNullable<CustomerSeed['address']>,
  customerId: Customer['id'],
  cityQuery: CityQuery,
) {
  const city = await cityQuery.findByNameAndUf(
    seedAddress.cityName,
    seedAddress.uf,
  );
  if (!city) {
    throw new Error(
      `[seed] city "${seedAddress.cityName}" not found for customer "${seed.email}"`,
    );
  }

  const address = CustomerAddress.create({
    customerId,
    name: 'Casa',
    postalCode: seedAddress.postalCode,
    street: seedAddress.street,
    streetNumber: '900',
    complement: null,
    neighborhood: seedAddress.neighborhood,
    cityId: city.id,
    isDefault: true,
  });

  if (address.hasErrors()) {
    throw new Error(
      `[seed] invalid address for "${seed.email}": ${JSON.stringify(address.notification.toJSON())}`,
    );
  }

  return address;
}

async function main() {
  initializeTransactionalContext({ storageDriver: StorageDriver.AUTO });

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });

  try {
    const uow = await app.resolve<UnitOfWork>(Providers.UNIT_OF_WORK);
    const cityQuery = await app.resolve<CityQuery>(Providers.CITY_QUERY);
    const planQuery = await app.resolve<PlanQuery>(Providers.PLAN_QUERY);
    const authServiceCustomer = await app.resolve<AuthService>(
      Providers.AUTH_SERVICE_CUSTOMER,
    );
    const authServiceEstablishment = await app.resolve<AuthService>(
      Providers.AUTH_SERVICE_ESTABLISHMENT,
    );

    const establishmentQuery = await app.resolve<EstablishmentQuery>(
      EstablishmentProviders.ESTABLISHMENT_QUERY,
    );
    const establishmentRepository = await app.resolve<EstablishmentRepository>(
      EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
    );
    const registerCollaboratorService =
      await app.resolve<RegisterCollaboratorService>(
        CollaboratorProviders.REGISTER_COLLABORATOR_SERVICE,
      );
    const activateCollaboratorAdminService =
      await app.resolve<ActivateCollaboratorAdminService>(
        CollaboratorProviders.ACTIVATE_COLLABORATOR_ADMIN_SERVICE,
      );
    const customerRepository = await app.resolve<CustomerRepository>(
      CustomerProviders.CUSTOMER_REPOSITORY,
    );
    const customerAddressRepository =
      await app.resolve<CustomerAddressRepository>(
        CustomerAddressProviders.CUSTOMER_ADDRESS_REPOSITORY,
      );
    const productRepository = await app.resolve<ProductRepository>(
      ProductProviders.PRODUCT_REPOSITORY,
    );
    const deliveryPriceRepository = await app.resolve<DeliveryPriceRepository>(
      DeliveryPriceProviders.DELIVERY_PRICE_REPOSITORY,
    );
    const paymentMethodRepository = await app.resolve<PaymentMethodRepository>(
      PaymentMethodProviders.PAYMENT_METHOD_REPOSITORY,
    );
    const statusRepository = await app.resolve<StatusRepository>(
      StatusProviders.STATUS_REPOSITORY,
    );

    const dataSource = app.get(DataSource);

    const city = await cityQuery.findByNameAndUf('São Paulo', 'SP');
    if (!city) {
      throw new Error(
        '[seed] city "São Paulo" not found — did migrations run against the `test` schema?',
      );
    }

    const plan = await planQuery.findFirst();
    if (!plan) {
      throw new Error(
        '[seed] no plan found — did migrations run against the `test` schema?',
      );
    }

    const establishments: Record<
      string,
      {
        id: string;
        slug: string;
        collaboratorEmail: string;
        secondCollaboratorEmail?: string;
        productId?: string;
        secondProductId?: string;
        promoActiveProductId?: string;
        promoExpiredProductId?: string;
        activePaymentMethodId?: string;
        inactivePaymentMethodId?: string;
        nonCancellableStatusId?: string;
        finalStatusId?: string;
        deliveryPriceId?: string;
      }
    > = {};

    for (const seed of ESTABLISHMENTS) {
      const result = await seedEstablishment(seed, {
        establishmentQuery,
        establishmentRepository,
        registerCollaboratorService,
        activateCollaboratorAdminService,
        dataSource,
        cityId: city.id,
        planId: plan.id,
        uow,
      });

      if (result.isNew && seed.secondCollaboratorEmail) {
        await seedSecondCollaborator(
          result.id,
          { ...seed, secondCollaboratorEmail: seed.secondCollaboratorEmail },
          { registerCollaboratorService, authServiceEstablishment, dataSource },
        );
      }

      let catalog: Awaited<ReturnType<typeof seedCatalog>> | null = null;
      if (result.isNew) {
        catalog = await seedCatalog(result, {
          productRepository,
          deliveryPriceRepository,
          paymentMethodRepository,
          statusRepository,
          uow,
        });
      }

      establishments[seed.key] = {
        id: result.id,
        slug: seed.slug,
        collaboratorEmail: seed.collaboratorEmail,
        secondCollaboratorEmail: seed.secondCollaboratorEmail,
        ...catalog,
      };
    }

    const customers: Record<
      string,
      { id: string; email: string; addressId: string | null }
    > = {};

    for (const seed of CUSTOMERS) {
      const result = await seedCustomer(seed, {
        customerRepository,
        customerAddressRepository,
        authServiceCustomer,
        cityQuery,
        uow,
      });
      customers[seed.key] = {
        id: result.id,
        email: seed.email,
        addressId: result.addressId,
      };
    }

    const baseline = {
      password: E2E_PASSWORD,
      deliveryPriceTiers: DELIVERY_PRICE_TIERS,
      establishments,
      customers,
    };

    mkdirSync(path.dirname(BASELINE_OUTPUT_PATH), { recursive: true });
    writeFileSync(BASELINE_OUTPUT_PATH, JSON.stringify(baseline, null, 2));

    console.log(`[seed] wrote baseline fixture to ${BASELINE_OUTPUT_PATH}`);
  } finally {
    await app.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
