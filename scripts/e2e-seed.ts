// E2E ONLY - run with `pnpm e2e:seed` (nway-api), always against .env.test.
//
// Seeds the auth-critical baseline the Playwright suite in the sibling
// `nway` repo depends on: two establishments with a working collaborator
// login each, and two customers with a working login + default address
// each. Idempotent (safe to re-run against a leftover `test` schema) —
// existing rows are detected by slug/email and left untouched.
//
// This intentionally bypasses RegisterEstablishmentUseCase and
// RegisterCustomerUseCase: those orchestrate live external calls (CNPJ
// lookup, postal-code lookup, email-verification send) that have no place
// in deterministic test seeding. Instead it reuses the same aggregate
// construction rules the domain's own unit tests use
// (EstablishmentDataBuilder) and the same auth-provisioning services the
// real use cases call (RegisterCollaboratorService, AuthService), so the
// resulting accounts are indistinguishable from real ones at login time.
//
// Deliberately NOT seeded here: products, delivery-price tiers, payment
// methods, extra order statuses, promotions. Those are flow-specific
// fixtures — extend this script (or add per-spec API-driven setup, per
// nway/e2e/README.md) when actually writing each flow's spec.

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
import { AppModule } from '@/app.module';
import { Providers } from '@/shared/application/constants/providers';
import { EstablishmentProviders } from '@/core/establishment/company/application/constants/providers';
import { CollaboratorProviders } from '@/core/establishment/collaborator/application/constants/providers';
import { CustomerProviders } from '@/core/customer/profile/application/constants/providers';
import { CustomerAddressProviders } from '@/core/customer/customer-addresses/application/constants/providers';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { Slug } from '@/core/establishment/company/domain/vos/slug.vo';
import { Cnpj } from '@/shared/domain/vos/cnpj.vo';
import { Address } from '@/shared/domain/vos/address.vo';
import { PostalCode } from '@/shared/domain/vos/postal-code.vo';
import { Id } from '@/shared/domain/vos/id.vo';
import { Email } from '@/shared/domain/vos/email.vo';
import { Customer } from '@/core/customer/profile/domain/entities/customer.aggregate';
import { CustomerAddress } from '@/core/customer/customer-addresses/domain/entities/customer-address.aggregate';
import type { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import type { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import type { RegisterCollaboratorService } from '@/core/establishment/collaborator/application/services/register-collaborator.service';
import type { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import type { CustomerAddressRepository } from '@/core/customer/customer-addresses/domain/repositories/customer-address.repository';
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

// Deterministic, valid CNPJ generator (same check-digit algorithm as
// validateCnpj in src/shared/domain/validators/class-validator-fields.ts)
// so establishment A/B each get a distinct, passing CNPJ without guessing.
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
  key: 'a' | 'b';
  slug: string;
  name: string;
  cnpjBase: string;
  collaboratorEmail: string;
};

type CustomerSeed = {
  key: '1' | '2';
  email: string;
  name: string;
};

const ESTABLISHMENTS: EstablishmentSeed[] = [
  {
    key: 'a',
    slug: 'e2e-establishment-a',
    name: 'E2E Establishment A',
    cnpjBase: '112223330001',
    collaboratorEmail: 'e2e-establishment-a@nway.test',
  },
  {
    key: 'b',
    slug: 'e2e-establishment-b',
    name: 'E2E Establishment B',
    cnpjBase: '112223330002',
    collaboratorEmail: 'e2e-establishment-b@nway.test',
  },
];

const CUSTOMERS: CustomerSeed[] = [
  { key: '1', email: 'e2e-customer-1@nway.test', name: 'E2E Customer One' },
  { key: '2', email: 'e2e-customer-2@nway.test', name: 'E2E Customer Two' },
];

async function seedEstablishment(
  seed: EstablishmentSeed,
  deps: {
    establishmentQuery: EstablishmentQuery;
    establishmentRepository: EstablishmentRepository;
    registerCollaboratorService: RegisterCollaboratorService;
    cityId: Id;
    planId: Id;
    uow: UnitOfWork;
  },
) {
  const existing = await deps.establishmentQuery.findBySlug(seed.slug);

  if (existing) {
    console.log(`[seed] establishment "${seed.slug}" already exists, skipping`);
    return { id: existing.id };
  }

  const establishment = EstablishmentDataBuilder({
    id: randomUUID(),
    name: seed.name,
    slug: Slug.ensure(seed.slug),
    cnpj: Cnpj.ensure(buildValidCnpj(seed.cnpjBase)),
    active: true,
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

  await deps.uow.do(async () => {
    await deps.establishmentRepository.create(establishment);

    try {
      await deps.registerCollaboratorService.register({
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
  });

  console.log(`[seed] created establishment "${seed.slug}"`);
  return { id: establishment.id.value };
}

async function seedCustomer(
  seed: CustomerSeed,
  deps: {
    customerRepository: CustomerRepository;
    customerAddressRepository: CustomerAddressRepository;
    authServiceCustomer: AuthService;
    cityId: Id;
    uow: UnitOfWork;
  },
) {
  const alreadyExists = await deps.customerRepository.existsByEmail(
    seed.email,
  );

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

  const address = CustomerAddress.create({
    customerId: customer.id,
    name: 'Casa',
    postalCode: '01310100',
    street: 'Avenida Paulista',
    streetNumber: '900',
    complement: null,
    neighborhood: 'Centro',
    cityId: deps.cityId,
    isDefault: true,
  });

  if (address.hasErrors()) {
    throw new Error(
      `[seed] invalid address for "${seed.email}": ${JSON.stringify(address.notification.toJSON())}`,
    );
  }

  await deps.uow.do(async () => {
    await deps.customerRepository.create(customer);
    await deps.customerAddressRepository.create(address);
    await deps.authServiceCustomer.createAuthUser({
      email: seed.email,
      enabled: true,
      emailVerified: true,
      password: E2E_PASSWORD,
    });
  });

  console.log(`[seed] created customer "${seed.email}"`);
  return { id: customer.id.value, addressId: address.id.value };
}

async function main() {
  initializeTransactionalContext({ storageDriver: StorageDriver.AUTO });

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });

  try {
    const uow = app.get<UnitOfWork>(Providers.UNIT_OF_WORK);
    const cityQuery = app.get<CityQuery>(Providers.CITY_QUERY);
    const planQuery = app.get<PlanQuery>(Providers.PLAN_QUERY);
    const authServiceCustomer = app.get<AuthService>(
      Providers.AUTH_SERVICE_CUSTOMER,
    );

    const establishmentQuery = app.get<EstablishmentQuery>(
      EstablishmentProviders.ESTABLISHMENT_QUERY,
    );
    const establishmentRepository = app.get<EstablishmentRepository>(
      EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
    );
    const registerCollaboratorService = app.get<RegisterCollaboratorService>(
      CollaboratorProviders.REGISTER_COLLABORATOR_SERVICE,
    );
    const customerRepository = app.get<CustomerRepository>(
      CustomerProviders.CUSTOMER_REPOSITORY,
    );
    const customerAddressRepository = app.get<CustomerAddressRepository>(
      CustomerAddressProviders.CUSTOMER_ADDRESS_REPOSITORY,
    );

    const city = await cityQuery.findByName('São Paulo');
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

    const establishments: Record<string, { id: string; slug: string }> = {};

    for (const seed of ESTABLISHMENTS) {
      const result = await seedEstablishment(seed, {
        establishmentQuery,
        establishmentRepository,
        registerCollaboratorService,
        cityId: city.id,
        planId: plan.id,
        uow,
      });
      establishments[seed.key] = { id: result.id, slug: seed.slug };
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
        cityId: city.id,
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
      establishments: {
        a: {
          ...establishments.a,
          collaboratorEmail: ESTABLISHMENTS[0].collaboratorEmail,
        },
        b: {
          ...establishments.b,
          collaboratorEmail: ESTABLISHMENTS[1].collaboratorEmail,
        },
      },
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
