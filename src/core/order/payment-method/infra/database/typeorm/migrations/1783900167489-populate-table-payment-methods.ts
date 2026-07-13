import { MigrationInterface, QueryRunner } from 'typeorm';

export class PopulateTablePaymentMethods1783900167489 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO payment_methods (code, name)
      VALUES
        ('credit_card', 'Cartão de Crédito'),
        ('debit_card', 'Cartão de Débito'),
        ('pix', 'PIX'),
        ('bank_slip', 'Boleto Bancário'),
        ('cash', 'Dinheiro');
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM payment_methods
      WHERE code IN (
        'credit_card',
        'debit_card',
        'pix',
        'bank_slip',
        'cash'
      );
    `);
  }
}
