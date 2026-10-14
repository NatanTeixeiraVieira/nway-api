import { randomInt, randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';

export type EstablishmentFixture = {
  establishmentId: string;
  collaboratorId: string;
  customerId: string;
  cityId: string;
  paymentMethodId: string;
  systemStatusId: string;
  cancellableStatusId: string;
  nonCancellableStatusId: string;
  finalStatusId: string;
};

const digits = (length: number) =>
  Array.from({ length }, () => randomInt(10)).join('');

/**
 * Inserts the smallest graph an order needs (establishment, admin
 * collaborator, customer, statuses, payment method) under fresh ids, so the
 * e2e seed living in the same schema is never touched. Paired with
 * `removeEstablishmentFixture`.
 */
export async function createEstablishmentFixture(
  dataSource: DataSource,
): Promise<EstablishmentFixture> {
  const suffix = randomUUID().slice(0, 8);
  const establishmentId = randomUUID();
  const collaboratorId = randomUUID();
  const customerId = randomUUID();

  try {
    return await insertGraph(dataSource, {
      suffix,
      establishmentId,
      collaboratorId,
      customerId,
    });
  } catch (error) {
    // A half-built graph would otherwise stay behind in the shared schema.
    await removeEstablishmentFixture(dataSource, {
      establishmentId,
      customerId,
    });
    throw error;
  }
}

async function insertGraph(
  dataSource: DataSource,
  ids: {
    suffix: string;
    establishmentId: string;
    collaboratorId: string;
    customerId: string;
  },
): Promise<EstablishmentFixture> {
  const { suffix, establishmentId, collaboratorId, customerId } = ids;

  const [{ id: planId }] = await dataSource.query<{ id: string }[]>(
    `SELECT id FROM plans LIMIT 1`,
  );
  const [{ id: cityId }] = await dataSource.query<{ id: string }[]>(
    `SELECT id FROM cities LIMIT 1`,
  );
  const [{ id: roleId }] = await dataSource.query<{ id: string }[]>(
    `SELECT id FROM roles WHERE establishment_id IS NULL LIMIT 1`,
  );

  await dataSource.query(
    `INSERT INTO establishments (
       id, name, responsible_name, responsible_cpf, responsible_phone_number,
       postal_code, neighborhood, street, street_number, longitude, latitude,
       cnpj, corporate_reason, establishment_phone_number, slug, city_id,
       plan_id, active
     ) VALUES ($1, $2, 'Owner', $3, '27999999999', '29000000', 'Centro',
       'Rua A', '1', -40.3, -20.3, $4, $2, '27999999999', $5, $6, $7, true)`,
    [
      establishmentId,
      `Integration ${suffix}`,
      digits(11),
      digits(14),
      `integration-${suffix}`,
      cityId,
      planId,
    ],
  );

  await dataSource.query(
    `INSERT INTO collaborators (id, name, email, establishment_id, role_id)
     VALUES ($1, 'Admin', $2, $3, $4)`,
    [
      collaboratorId,
      `admin-${suffix}@integration.test`,
      establishmentId,
      roleId,
    ],
  );

  await dataSource.query(
    `INSERT INTO customers (id, name, email) VALUES ($1, 'Customer', $2)`,
    [customerId, `customer-${suffix}@integration.test`],
  );

  const insertStatus = async (
    name: string,
    allowCancellation: boolean,
    flags: { isSystem?: boolean; isFinal?: boolean } = {},
  ): Promise<string> => {
    const [{ id }] = await dataSource.query<{ id: string }[]>(
      `INSERT INTO order_statuses (
         name, description, color, allow_cancellation, establishment_id,
         is_system, is_final, created_by, updated_by
       ) VALUES ($1::varchar, $1::varchar, '#000000', $2, $3, $4, $5, $6, $6)
       RETURNING id`,
      [
        name,
        allowCancellation,
        establishmentId,
        flags.isSystem ?? false,
        flags.isFinal ?? false,
        collaboratorId,
      ],
    );
    return id;
  };

  const systemStatusId = await insertStatus('Confirmed', true, {
    isSystem: true,
  });
  const cancellableStatusId = await insertStatus('Preparing', true);
  const nonCancellableStatusId = await insertStatus('Out for delivery', false);
  const finalStatusId = await insertStatus('Delivered', false, {
    isFinal: true,
  });

  const [{ id: paymentMethodId }] = await dataSource.query<{ id: string }[]>(
    `INSERT INTO establishment_payment_methods (
       name, active, establishment_id, created_by, updated_by
     ) VALUES ('Cash', true, $1, $2, $2) RETURNING id`,
    [establishmentId, collaboratorId],
  );

  return {
    establishmentId,
    collaboratorId,
    customerId,
    cityId,
    paymentMethodId,
    systemStatusId,
    cancellableStatusId,
    nonCancellableStatusId,
    finalStatusId,
  };
}

let orderNumber = 0;

export async function insertOrderFixture(
  dataSource: DataSource,
  fixture: EstablishmentFixture,
  statusId: string,
): Promise<string> {
  orderNumber += 1;

  const [{ id }] = await dataSource.query<{ id: string }[]>(
    `INSERT INTO orders (
       establishment_id, customer_id, status_id, value, delivery_value,
       final_value, establishment_payment_method_id, order_number,
       delivery_postal_code, delivery_street, delivery_city_id
     ) VALUES ($1, $2, $3, 10, 5, 15, $4, $5, '29000000', 'Rua B', $6)
     RETURNING id`,
    [
      fixture.establishmentId,
      fixture.customerId,
      statusId,
      fixture.paymentMethodId,
      orderNumber,
      fixture.cityId,
    ],
  );

  return id;
}

export async function removeEstablishmentFixture(
  dataSource: DataSource,
  fixture: Pick<EstablishmentFixture, 'establishmentId' | 'customerId'>,
): Promise<void> {
  const { establishmentId, customerId } = fixture;

  await dataSource.query(
    `DELETE FROM order_item_custom_field_answers
      WHERE order_item_id IN (
        SELECT oi.id FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        WHERE o.establishment_id = $1)`,
    [establishmentId],
  );
  await dataSource.query(
    `DELETE FROM order_items WHERE order_id IN (
       SELECT id FROM orders WHERE establishment_id = $1)`,
    [establishmentId],
  );
  await dataSource.query(`DELETE FROM orders WHERE establishment_id = $1`, [
    establishmentId,
  ]);
  await dataSource.query(
    `DELETE FROM establishment_order_sequences WHERE establishment_id = $1`,
    [establishmentId],
  );
  await dataSource.query(
    `DELETE FROM customer_cart_items WHERE customer_id = $1`,
    [customerId],
  );
  await dataSource.query(
    `DELETE FROM customer_addresses WHERE customer_id = $1`,
    [customerId],
  );
  await dataSource.query(`DELETE FROM products WHERE establishment_id = $1`, [
    establishmentId,
  ]);
  await dataSource.query(
    `DELETE FROM establishment_payment_methods WHERE establishment_id = $1`,
    [establishmentId],
  );
  await dataSource.query(
    `DELETE FROM order_statuses WHERE establishment_id = $1`,
    [establishmentId],
  );
  await dataSource.query(`DELETE FROM customers WHERE id = $1`, [customerId]);
  await dataSource.query(
    `DELETE FROM collaborators WHERE establishment_id = $1`,
    [establishmentId],
  );
  await dataSource.query(`DELETE FROM establishments WHERE id = $1`, [
    establishmentId,
  ]);
}
