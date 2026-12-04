// The settings of your team's Dovadă instance (README.md, section 2), read from the environment or from a .env file
// in the project's folder. None has a default: the address, your seat account, its password and your case copy come
// from your team's hand-out.
import { existsSync } from 'node:fs';

export interface LabSettings {
  baseUrl: string;
  username: string;
  password: string;
  caseReference: string;
}

const NAMES = {
  baseUrl: 'BASE_URL',
  username: 'LAB_USERNAME',
  password: 'LAB_PASSWORD',
  caseReference: 'CASE_REFERENCE',
} as const;

// Loads .env when it exists; a variable already set in the environment keeps its value.
export function loadEnvFile(path = '.env'): void {
  if (existsSync(path)) {
    process.loadEnvFile(path);
  }
}

// A value that is empty, blank or still holds a placeholder of .env.example, such as <your seat>, counts as unset.
const PLACEHOLDER = /<your [^<>]*>/i;

function read(source: NodeJS.ProcessEnv, name: string): string | undefined {
  const value = source[name];
  if (value === undefined || value.trim() === '' || PLACEHOLDER.test(value)) {
    return undefined;
  }
  return value;
}

function checkedBaseUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(
      `BASE_URL is not an address: give your team's instance address (README.md, section 2).`,
    );
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error('BASE_URL must start with https:// or http:// (README.md, section 2).');
  }
  if (url.username !== '' || url.password !== '') {
    throw new Error(
      'BASE_URL holds no user name or password: give them as LAB_USERNAME and LAB_PASSWORD (README.md, section 2).',
    );
  }
  if (url.pathname !== '/' || url.search !== '' || url.hash !== '') {
    throw new Error(
      'BASE_URL is the address of the instance alone, without /login or another path (README.md, section 2).',
    );
  }
  return url.origin;
}

// Called inside a test or a fixture, so that listing the tests needs no settings.
export function labSettings(source: NodeJS.ProcessEnv = process.env): LabSettings {
  const missing = Object.values(NAMES).filter((name) => read(source, name) === undefined);
  if (missing.length > 0) {
    throw new Error(
      `Set ${missing.join(', ')} in .env or in the environment before running the tests (README.md, section 2).`,
    );
  }
  return {
    baseUrl: checkedBaseUrl(read(source, NAMES.baseUrl) ?? ''),
    username: read(source, NAMES.username) ?? '',
    password: read(source, NAMES.password) ?? '',
    caseReference: read(source, NAMES.caseReference) ?? '',
  };
}
