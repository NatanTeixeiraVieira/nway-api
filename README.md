# NWay

## Migrations

Migrations in this project are organized by modules. The shared module contains common tables and should be created and run first, followed by the module-specific migrations.

### Available Commands

#### Generate Migration

Automatically generates a migration by comparing your entities with the current database schema:

```bash
npm run migration-generate:dev --module=<module-path> --name=<migration-name>
```

**Examples:**

```bash
npm run migration-generate:dev --module=shared --name=add-common-tables
npm run migration-generate:dev --module=core/establishment --name=add-establishment-and-theme-tables
```

#### Create Migration

Creates an empty migration file for manual implementation:

```bash
npm run migration-create:dev --module=<module-path> --name=<migration-name>
```

**Example:**

```bash
npm run migration-create:dev --module=core/auth --name=add-custom-index
```

#### Run Migrations

Executes all pending migrations:

```bash
npm run migration-run:dev
```

#### Revert Migration

Reverts the last executed migration:

```bash
npm run migration-revert:dev
```

### Migration Order

> **Important:** Always follow this sequence when creating migrations:

1. **First:** Create and run migrations for the `shared` module (common tables)
2. **Then:** Create and run migrations for specific modules (e.g., `core/establishment`, `core/auth`)

This ensures that shared dependencies are available before module-specific tables are created.

### Best Practices

> ⚠️ **Warning:** Always work with small, incremental changes per migration.

- **Keep migrations focused:** Each migration should handle a single, specific change (e.g., add one table, modify one column)
- **Always review generated migrations:** Automated generation may produce unexpected SQL. Review the generated file before running it
- **Test migrations thoroughly:** Run migrations in development environment first and verify the database state
- **Document complex changes:** Add comments in migration files for non-obvious changes
- **Never modify existing migrations:** Once a migration has been run in any environment, create a new migration to make further changes

### File Structure

Migrations are stored in the following structure:

```
src/
├── shared/
│   └── infra/
│       └── database/
│           └── typeorm/
│               └── migrations/
└── core/
    └── <module>/
          └── infra/
              └── database/
                  └── typeorm/
                      └── migrations/
```

### Notes

- All migration commands use the `.env.development` configuration file
- The `--module` parameter accepts nested paths (e.g., `core/establishment`)
- Migration names should be descriptive and use kebab-case
- Generated migrations include timestamp prefixes automatically

## Super Admin

The super-admin profile has no database table and no self-service signup —
creating one is a manual Keycloak admin-console procedure. See
[`docs/super-admin-keycloak-setup.md`](./docs/super-admin-keycloak-setup.md).

## Deploy

Pushing to `main` deploys to production. See [`DEPLOY.md`](./DEPLOY.md) for the first-time setup and day-to-day operations.
