import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProductReviewsRatingCheck1787277305044 implements MigrationInterface {
  // The 1-5 range was enforced only by the DTO and the domain validator, so
  // anything writing through another path could store an out-of-range rating
  // and quietly skew every average built on it.
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "product_reviews"
      ADD CONSTRAINT "chk_product_reviews__rating_range"
      CHECK ("rating" BETWEEN 1 AND 5)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "product_reviews"
      DROP CONSTRAINT IF EXISTS "chk_product_reviews__rating_range"
    `);
  }
}
