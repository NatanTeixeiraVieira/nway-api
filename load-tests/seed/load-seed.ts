// LOAD TEST ONLY - run with `pnpm loadtest:seed`, always against
// .env.loadtest. Bulk-populates the `loadtest` Postgres schema for the
// throughput/relative-comparison scenarios (see ../scenarios/) and creates
// a small set of dedicated, isolated fixtures the concurrency scripts (see
// ../concurrency/) depend on — recorded in ../seed/manifest.json.
//
// Follows the exact bypass pattern scripts/e2e-seed.ts already established:
// establishments/products/customers/addresses are built directly via data
// builders/aggregate factories and persisted through repositories inside
// `uow.do()`, instead of going through RegisterEstablishmentUseCase /
// RegisterCustomerUseCase — those call live external CNPJ/postal-code/email
// APIs that have no place in bulk local seeding. Collaborator/customer auth
// IS provisioned for real (via RegisterCollaboratorService / AuthService),
// since Keycloak is a hard dependency for login — see this repo's own
// investigation notes in the PR/session this script was introduced in.
//
// Idempotent per establishment/customer by slug/email, same as
// e2e-seed.ts — an entity found already existing is assumed fully seeded
// and skipped. In normal usage this branch is rarely hit: `pnpm
// loadtest:prepare` always resets both the Postgres schema and Keycloak
// first, so every full run starts from empty. It exists so `pnpm
// loadtest:seed` can also be re-run on its own (e.g. to top up more bulk
// establishments) without disturbing already-seeded data.

import 'reflect-metadata';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { config } from 'dotenv';

config({ path: path.join(__dirname, '../../.env.loadtest') });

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
import { CategoryProviders } from '@/core/product-catalog/category/application/constants/providers';
import { DeliveryPriceProviders } from '@/core/order/delivery-price/application/constants/providers';
import { PaymentMethodProviders } from '@/core/order/payment-method/application/constants/providers';
import { StatusProviders } from '@/core/order/status/application/constants/providers';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { Payer } from '@/core/establishment/company/domain/vos/payer.vo';
import { ProductDataBuilder } from '@/core/product-catalog/product/domain/testing/helpers/product-data-builder';
import { CategoryDataBuilder } from '@/core/product-catalog/category/domain/testing/helpers/category-data-builder';
import { CategoryProducts } from '@/core/product-catalog/category/domain/entities/category-products.entity';
import { Slug } from '@/core/establishment/company/domain/vos/slug.vo';
import { WeekdaysMapper } from '@/core/establishment/company/domain/vos/weekday.vo';
import { Cnpj } from '@/shared/domain/vos/cnpj.vo';
import { Address } from '@/shared/domain/vos/address.vo';
import { PostalCode } from '@/shared/domain/vos/postal-code.vo';
import { Coordinates } from '@/shared/domain/vos/coordinates.vo';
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
import type { CategoryRepository } from '@/core/product-catalog/category/domain/repositories/category.repository';
import type { DeliveryPriceRepository } from '@/core/order/delivery-price/domain/repositories/delivery-price.repository';
import type { PaymentMethodRepository } from '@/core/order/payment-method/domain/repositories/payment-method.repository';
import type { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import type { PlanQuery } from '@/shared/application/queries/plan.query';
import type { AuthService } from '@/shared/application/auth/services/auth.service';
import type { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import {
  LOAD_SEED_PASSWORD,
  SeedConfig,
  establishmentCnpj,
  establishmentSlug,
  establishmentCollaboratorEmail,
  establishmentPostalCode,
  establishmentCoordinates,
  customerEmail,
  customerAddressPostalCode,
  productName,
  categoryName,
  PRODUCT_CATEGORY_TERMS,
  CONCURRENCY_ESTABLISHMENT_SLUG,
  CONCURRENCY_ESTABLISHMENT_CNPJ,
  CONCURRENCY_COLLABORATOR_EMAIL,
  CONCURRENCY_ADDRESS_CUSTOMER_EMAIL,
  CONCURRENCY_ADDRESS_COUNT,
  CONCURRENCY_FAVORITE_CUSTOMER_EMAIL,
  CONCURRENCY_CANCEL_CUSTOMER_EMAIL,
  concurrencyOrderCustomerEmail,
} from './fixtures';

const OUTPUT_DIR = path.join(__dirname);
const RESULTS_DIR = path.join(__dirname, '../results');

type CityRow = { id: string; name: string; state_id: string };

type Deps = {
  uow: UnitOfWork;
  planQuery: PlanQuery;
  authServiceCustomer: AuthService;
  establishmentQuery: EstablishmentQuery;
  establishmentRepository: EstablishmentRepository;
  registerCollaboratorService: RegisterCollaboratorService;
  activateCollaboratorAdminService: ActivateCollaboratorAdminService;
  customerRepository: CustomerRepository;
  customerAddressRepository: CustomerAddressRepository;
  productRepository: ProductRepository;
  categoryRepository: CategoryRepository;
  deliveryPriceRepository: DeliveryPriceRepository;
  paymentMethodRepository: PaymentMethodRepository;
  statusRepository: StatusRepository;
  dataSource: DataSource;
  cities: CityRow[];
  planId: Id;
};

// Wide enough to plausibly cover the postal-code-stub-server.ts jitter
// (~±0.5deg on the customer side) combined with the establishment's own
// jitter (~±0.2deg) — see fixtures.ts's coordinate comments. Checkout needs
// SOME covering tier for order-creation flows to succeed reliably.
const DELIVERY_PRICE_TIERS = [
  { radiusKm: 20, price: 6.9 },
  { radiusKm: 50, price: 11.9 },
  { radiusKm: 100, price: 17.9 },
];

async function addWideOpeningHours(
  establishment: ReturnType<typeof EstablishmentDataBuilder>,
  addedBy: Id,
  deps: Deps,
) {
  for (const weekdayId of Object.keys(WeekdaysMapper)) {
    establishment.addOpeningHour({
      addedBy,
      startDate: '00:00:00',
      endDate: '23:59:59',
      weekdayId,
    });
  }
  await deps.uow.do(async () => {
    await deps.establishmentRepository.update(establishment);
  });
}

type EstablishmentSeedResult = {
  id: string;
  slug: string;
  productIds: string[];
  activePaymentMethodId: string;
};

async function seedEstablishment(
  index: number | 'concurrency',
  deps: Deps,
): Promise<EstablishmentSeedResult> {
  const isConcurrency = index === 'concurrency';
  const slug = isConcurrency ? CONCURRENCY_ESTABLISHMENT_SLUG : establishmentSlug(index);
  const collaboratorEmail = isConcurrency
    ? CONCURRENCY_COLLABORATOR_EMAIL
    : establishmentCollaboratorEmail(index);
  const cnpj = isConcurrency
    ? CONCURRENCY_ESTABLISHMENT_CNPJ
    : establishmentCnpj(index);
  const numericIndex = isConcurrency ? 0 : index;
  const productCount = isConcurrency ? 1 : SeedConfig.productsPerEstablishment;

  const existing = await deps.establishmentQuery.findBySlug(slug);
  if (existing) {
    console.log(`[seed] establishment "${slug}" already exists, skipping`);
    const productRows = await deps.dataSource.query(
      `SELECT id FROM products WHERE establishment_id = $1 ORDER BY created_at LIMIT $2`,
      [existing.id, productCount],
    );
    const paymentMethodRows = await deps.dataSource.query(
      `SELECT id FROM establishment_payment_methods WHERE establishment_id = $1 AND active = true ORDER BY created_at LIMIT 1`,
      [existing.id],
    );
    return {
      id: existing.id,
      slug,
      productIds: productRows.map((r: { id: string }) => r.id),
      activePaymentMethodId: paymentMethodRows[0]?.id,
    };
  }

  const city = deps.cities[numericIndex % deps.cities.length];
  const coordinates = establishmentCoordinates(numericIndex);

  const establishment = EstablishmentDataBuilder({
    name: `Load Establishment ${isConcurrency ? 'Concurrency' : numericIndex}`,
    slug: Slug.ensure(slug),
    cnpj: Cnpj.ensure(cnpj),
    active: true,
    payer: new Payer({
      name: `Load Establishment ${numericIndex}`,
      email: new Email('payer@nway.loadtest'),
    }),
    nextDueDate: new Date(Date.now() + 30 * 86_400_000),
    planId: deps.planId,
    coordinates: Coordinates.ensure(coordinates),
    address: Address.ensure({
      postalCode: PostalCode.ensure(establishmentPostalCode(numericIndex)),
      neighborhood: 'Centro',
      street: 'Avenida Load Test',
      streetNumber: String(1000 + numericIndex),
      cityId: Id.ensure(city.id),
    }),
  });

  if (establishment.hasErrors()) {
    throw new Error(
      `[seed] invalid establishment "${slug}": ${JSON.stringify(establishment.notification.toJSON())}`,
    );
  }

  let collaboratorId: Id | null = null;

  await deps.uow.do(async () => {
    await deps.establishmentRepository.create(establishment);

    try {
      collaboratorId = await deps.registerCollaboratorService.register({
        establishmentId: establishment.id,
        name: `Load Establishment ${numericIndex} Admin`,
        email: collaboratorEmail,
        password: LOAD_SEED_PASSWORD,
      });
    } catch (error) {
      if (error instanceof ConflictError) {
        console.log(
          `[seed] collaborator "${collaboratorEmail}" already exists, skipping activation`,
        );
        return;
      }
      throw error;
    }

    await deps.activateCollaboratorAdminService.activate({
      establishmentId: establishment.id,
    });
    await deps.dataSource.query(
      `UPDATE collaborators SET email_verified = now() WHERE email = $1`,
      [collaboratorEmail],
    );
  });

  if (!collaboratorId) {
    throw new Error(`[seed] collaborator for "${slug}" was never created`);
  }

  await addWideOpeningHours(establishment, collaboratorId, deps);

  const products: ReturnType<typeof ProductDataBuilder>[] = [];
  for (let p = 0; p < productCount; p++) {
    const hasPromotion = !isConcurrency && Math.random() < SeedConfig.promotionRatio;
    products.push(
      ProductDataBuilder({
        establishmentId: establishment.id,
        name: productName(numericIndex, p),
        price: 10 + ((numericIndex * 7 + p * 3) % 90),
        active: true,
        canBeReviewed: true,
        promotion: hasPromotion
          ? new Promotion({
              type: 'percent',
              value: 15,
              showOriginal: true,
              startAt: new Date(Date.now() - 30 * 86_400_000),
              endAt: new Date(Date.now() + 30 * 86_400_000),
              active: true,
            })
          : null,
        audit: {
          createdAt: new Date(),
          updatedAt: new Date(),
          createdBy: collaboratorId,
          updatedBy: collaboratorId,
        },
      }),
    );
  }

  const activePaymentMethod = PaymentMethod.create({
    establishmentId: establishment.id,
    name: 'Cartão de Crédito',
    code: 'credit_card',
    createdBy: collaboratorId,
  });

  const systemStatus = Status.createSystemStatus({
    establishmentId: establishment.id,
    name: 'Pedido Confirmado',
    description: 'Seu pedido foi confirmado',
    color: '#0EA5E9',
    allowCancellation: true,
    createdBy: collaboratorId,
  });
  const finalStatus = Status.createFinalStatus({
    establishmentId: establishment.id,
    name: 'Entregue',
    description: 'Seu pedido foi entregue',
    color: '#22C55E',
    allowCancellation: false,
    createdBy: collaboratorId,
  });

  if (products.some((p) => p.hasErrors())) {
    throw new Error(`[seed] invalid product for "${slug}"`);
  }
  if (activePaymentMethod.hasErrors() || systemStatus.hasErrors() || finalStatus.hasErrors()) {
    throw new Error(`[seed] invalid catalog fixture for "${slug}"`);
  }

  const categoryCount = isConcurrency ? 0 : SeedConfig.categoriesPerEstablishment;
  const categories: ReturnType<typeof CategoryDataBuilder>[] = [];
  if (categoryCount > 0) {
    const chunkSize = Math.max(1, Math.ceil(products.length / categoryCount));
    for (let c = 0; c < categoryCount; c++) {
      const slice = products.slice(c * chunkSize, (c + 1) * chunkSize);
      if (slice.length === 0) continue;
      categories.push(
        CategoryDataBuilder({
          establishmentId: establishment.id,
          name: categoryName(c),
          position: c + 1,
          audit: {
            createdAt: new Date(),
            updatedAt: new Date(),
            deletedAt: null,
            createdBy: collaboratorId,
            updatedBy: collaboratorId,
            deletedBy: null,
          },
          products: slice.map(
            (product, i) =>
              new CategoryProducts({
                productId: product.id,
                position: i + 1,
                audit: { createdAt: new Date(), createdBy: collaboratorId! },
              }),
          ),
        }),
      );
    }
  }

  await deps.uow.do(async () => {
    for (const product of products) {
      await deps.productRepository.create(product);
    }
    await deps.paymentMethodRepository.create(activePaymentMethod);
    await deps.statusRepository.create(systemStatus);
    await deps.statusRepository.create(finalStatus);

    for (const tier of DELIVERY_PRICE_TIERS) {
      await deps.deliveryPriceRepository.create(
        DeliveryPrice.create({
          establishmentId: establishment.id,
          radiusKm: tier.radiusKm,
          price: tier.price,
          createdBy: collaboratorId!,
        }),
      );
    }

    for (const category of categories) {
      await deps.categoryRepository.create(category);
    }
  });

  console.log(
    `[seed] created establishment "${slug}" with ${products.length} products, ${categories.length} categories`,
  );

  return {
    id: establishment.id.value,
    slug,
    productIds: products.map((p) => p.id.value),
    activePaymentMethodId: activePaymentMethod.id.value,
  };
}

type CustomerSeedResult = { id: string; email: string; addressIds: string[] };

async function seedCustomer(
  email: string,
  index: number,
  addressCount: number,
  deps: Deps,
): Promise<CustomerSeedResult> {
  const alreadyExists = await deps.customerRepository.existsByEmail(email);

  if (alreadyExists) {
    console.log(`[seed] customer "${email}" already exists, skipping`);
    const existing = await deps.customerRepository.findByEmail(Email.ensure(email));
    const addressRows = await deps.dataSource.query(
      `SELECT id FROM customer_addresses WHERE customer_id = $1 ORDER BY created_at`,
      [existing!.id.value],
    );
    return {
      id: existing!.id.value,
      email,
      addressIds: addressRows.map((r: { id: string }) => r.id),
    };
  }

  const customer = Customer.register({ name: `Load Customer ${index}`, email });
  if (customer.hasErrors()) {
    throw new Error(
      `[seed] invalid customer "${email}": ${JSON.stringify(customer.notification.toJSON())}`,
    );
  }

  const addresses: ReturnType<typeof CustomerAddress.create>[] = [];
  for (let a = 0; a < addressCount; a++) {
    const city = deps.cities[(index + a) % deps.cities.length];
    const address = CustomerAddress.create({
      customerId: customer.id,
      name: a === 0 ? 'Casa' : `Endereço ${a + 1}`,
      postalCode: customerAddressPostalCode(index, a),
      street: 'Rua Load Test',
      streetNumber: String(100 + a),
      complement: null,
      neighborhood: 'Centro',
      cityId: Id.ensure(city.id),
      isDefault: a === 0,
    });
    if (address.hasErrors()) {
      throw new Error(
        `[seed] invalid address for "${email}": ${JSON.stringify(address.notification.toJSON())}`,
      );
    }
    addresses.push(address);
  }

  await deps.uow.do(async () => {
    await deps.customerRepository.create(customer);
    for (const address of addresses) {
      await deps.customerAddressRepository.create(address);
    }
    await deps.authServiceCustomer.createAuthUser({
      email,
      enabled: true,
      emailVerified: true,
      password: LOAD_SEED_PASSWORD,
    });
    // authServiceCustomer.createAuthUser's emailVerified only sets the
    // Keycloak-side flag — CustomerLoginUseCase separately checks
    // Postgres's own customers.email_verified column and rejects login if
    // it's unset (login.usecase.ts:53-57), so it has to be set here too,
    // same as the collaborator activation flow below does.
    await deps.dataSource.query(
      `UPDATE customers SET email_verified = now() WHERE email = $1`,
      [email],
    );
  });

  console.log(`[seed] created customer "${email}" with ${addresses.length} addresses`);
  return {
    id: customer.id.value,
    email,
    addressIds: addresses.map((a) => a.id.value),
  };
}

async function citiesSpreadAcrossStates(dataSource: DataSource): Promise<CityRow[]> {
  const rows = await dataSource.query(`
    SELECT id, name, state_id FROM (
      SELECT id, name, state_id,
        ROW_NUMBER() OVER (PARTITION BY state_id ORDER BY name) AS rn
      FROM cities
    ) t
    WHERE rn <= 3
    ORDER BY state_id, name
  `);
  return rows;
}

function writeCsv(fileName: string, header: string, rows: string[]) {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(
    path.join(OUTPUT_DIR, fileName),
    [header, ...rows].join('\n') + '\n',
  );
}

async function main() {
  initializeTransactionalContext({ storageDriver: StorageDriver.AUTO });

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });

  try {
    const uow = await app.resolve<UnitOfWork>(Providers.UNIT_OF_WORK);
    const planQuery = await app.resolve<PlanQuery>(Providers.PLAN_QUERY);
    const authServiceCustomer = await app.resolve<AuthService>(
      Providers.AUTH_SERVICE_CUSTOMER,
    );
    const establishmentQuery = await app.resolve<EstablishmentQuery>(
      EstablishmentProviders.ESTABLISHMENT_QUERY,
    );
    const establishmentRepository = await app.resolve<EstablishmentRepository>(
      EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
    );
    const registerCollaboratorService = await app.resolve<RegisterCollaboratorService>(
      CollaboratorProviders.REGISTER_COLLABORATOR_SERVICE,
    );
    const activateCollaboratorAdminService =
      await app.resolve<ActivateCollaboratorAdminService>(
        CollaboratorProviders.ACTIVATE_COLLABORATOR_ADMIN_SERVICE,
      );
    const customerRepository = await app.resolve<CustomerRepository>(
      CustomerProviders.CUSTOMER_REPOSITORY,
    );
    const customerAddressRepository = await app.resolve<CustomerAddressRepository>(
      CustomerAddressProviders.CUSTOMER_ADDRESS_REPOSITORY,
    );
    const productRepository = await app.resolve<ProductRepository>(
      ProductProviders.PRODUCT_REPOSITORY,
    );
    const categoryRepository = await app.resolve<CategoryRepository>(
      CategoryProviders.CATEGORY_REPOSITORY,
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

    const plan = await planQuery.findFirst();
    if (!plan) {
      throw new Error(
        '[seed] no plan found — did migrations run against the `loadtest` schema?',
      );
    }

    const cities = await citiesSpreadAcrossStates(dataSource);
    if (cities.length === 0) {
      throw new Error(
        '[seed] no cities found — did migrations run against the `loadtest` schema?',
      );
    }

    const deps: Deps = {
      uow,
      planQuery,
      authServiceCustomer,
      establishmentQuery,
      establishmentRepository,
      registerCollaboratorService,
      activateCollaboratorAdminService,
      customerRepository,
      customerAddressRepository,
      productRepository,
      categoryRepository,
      deliveryPriceRepository,
      paymentMethodRepository,
      statusRepository,
      dataSource,
      cities,
      planId: plan.id,
    };

    console.log(
      `[seed] seeding ${SeedConfig.establishments} establishments x ${SeedConfig.productsPerEstablishment} products, ${SeedConfig.customers} customers x ${SeedConfig.addressesPerCustomer} addresses...`,
    );

    const establishmentResults: EstablishmentSeedResult[] = [];
    for (let i = 0; i < SeedConfig.establishments; i++) {
      establishmentResults.push(await seedEstablishment(i, deps));
    }

    const customerResults: CustomerSeedResult[] = [];
    for (let i = 0; i < SeedConfig.customers; i++) {
      customerResults.push(
        await seedCustomer(customerEmail(i), i, SeedConfig.addressesPerCustomer, deps),
      );
    }

    console.log('[seed] seeding dedicated concurrency fixtures...');

    const concurrencyEstablishment = await seedEstablishment('concurrency', deps);

    const addressRaceCustomer = await seedCustomer(
      CONCURRENCY_ADDRESS_CUSTOMER_EMAIL,
      900_000,
      CONCURRENCY_ADDRESS_COUNT,
      deps,
    );
    const favoriteCustomer = await seedCustomer(
      CONCURRENCY_FAVORITE_CUSTOMER_EMAIL,
      900_001,
      1,
      deps,
    );
    const cancelCustomer = await seedCustomer(
      CONCURRENCY_CANCEL_CUSTOMER_EMAIL,
      900_002,
      1,
      deps,
    );
    const orderCustomers: CustomerSeedResult[] = [];
    for (let i = 0; i < SeedConfig.orderConcurrencyCustomers; i++) {
      orderCustomers.push(
        await seedCustomer(concurrencyOrderCustomerEmail(i), 900_100 + i, 1, deps),
      );
    }

    const manifest = {
      password: LOAD_SEED_PASSWORD,
      concurrency: {
        addressRace: {
          customerEmail: CONCURRENCY_ADDRESS_CUSTOMER_EMAIL,
          addressIds: addressRaceCustomer.addressIds,
        },
        favoriteToggle: {
          customerEmail: CONCURRENCY_FAVORITE_CUSTOMER_EMAIL,
          productId: concurrencyEstablishment.productIds[0],
        },
        orderNumber: {
          establishmentId: concurrencyEstablishment.id,
          establishmentPaymentMethodId: concurrencyEstablishment.activePaymentMethodId,
          productId: concurrencyEstablishment.productIds[0],
          customerEmails: orderCustomers.map((c) => c.email),
        },
        cancelOrder: {
          establishmentId: concurrencyEstablishment.id,
          establishmentPaymentMethodId: concurrencyEstablishment.activePaymentMethodId,
          productId: concurrencyEstablishment.productIds[0],
          customerEmail: CONCURRENCY_CANCEL_CUSTOMER_EMAIL,
          collaboratorEmail: CONCURRENCY_COLLABORATOR_EMAIL,
        },
      },
    };

    mkdirSync(OUTPUT_DIR, { recursive: true });
    writeFileSync(
      path.join(OUTPUT_DIR, 'manifest.json'),
      JSON.stringify(manifest, null, 2),
    );
    console.log(`[seed] wrote manifest to ${path.join(OUTPUT_DIR, 'manifest.json')}`);

    writeCsv(
      'establishments.csv',
      'establishmentId',
      establishmentResults.map((e) => e.id),
    );
    writeCsv(
      'customers.csv',
      'email',
      customerResults.map((c) => c.email),
    );
    writeCsv(
      'search-terms.csv',
      'term',
      PRODUCT_CATEGORY_TERMS,
    );

    mkdirSync(RESULTS_DIR, { recursive: true });

    console.log('[seed] done.');
  } finally {
    await app.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
