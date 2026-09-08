import { readFileSync } from 'node:fs';
import path from 'node:path';

// Written once by `pnpm loadtest:seed` (load-tests/seed/load-seed.ts). Holds
// the IDs/emails of the dedicated fixtures reserved for the concurrency
// scripts — kept separate from the bulk catalog/customer volume so
// re-running the bulk seed never invalidates state a concurrency script
// depends on.
export type ConcurrencyManifest = {
  password: string;
  concurrency: {
    addressRace: { customerEmail: string; addressIds: string[] };
    favoriteToggle: { customerEmail: string; productId: string };
    orderNumber: {
      establishmentId: string;
      establishmentPaymentMethodId: string;
      productId: string;
      customerEmails: string[];
    };
    cancelOrder: {
      establishmentId: string;
      establishmentPaymentMethodId: string;
      productId: string;
      customerEmail: string;
      collaboratorEmail: string;
    };
  };
};

const MANIFEST_PATH = path.join(__dirname, '../../seed/manifest.json');

export function loadManifest(): ConcurrencyManifest {
  try {
    return JSON.parse(readFileSync(MANIFEST_PATH, 'utf-8'));
  } catch (error) {
    throw new Error(
      `[manifest] could not read ${MANIFEST_PATH} — run "pnpm loadtest:seed" first. ${error}`,
    );
  }
}
