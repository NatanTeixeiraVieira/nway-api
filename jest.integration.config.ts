import 'reflect-metadata';
import { pathsToModuleNameMapper } from 'ts-jest';
import { compilerOptions } from './tsconfig.json';

// Integration tests hit the real Postgres (schema from .env.test) and are kept
// out of the unit run: they need the database container up and are slower.
export default {
  moduleFileExtensions: ['js', 'json', 'ts'],
  moduleNameMapper: pathsToModuleNameMapper(compilerOptions.paths, {
    prefix: '<rootDir>/',
  }),
  testRegex: '.*\\.int-spec\\.ts$',
  transform: {
    '^.+\\.ts$': 'ts-jest',
  },
  testEnvironment: 'node',
  testTimeout: 120_000,
  setupFiles: ['<rootDir>/jest.setup.ts'],
};
