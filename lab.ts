// The settings of your team's Dovadă instance, read from the environment (README.md, section 2).
// None has a default: the address, your seat account, its password and your case copy come from your team's hand-out.
export interface LabSettings {
  baseUrl: string;
  username: string;
  password: string;
  caseReference: string;
}

function read(name: string): string | undefined {
  const value = process.env[name];
  return value === undefined || value.trim() === '' ? undefined : value;
}

// Called inside a test or a hook, so that listing the tests needs no settings.
export function labSettings(): LabSettings {
  const baseUrl = read('BASE_URL');
  const username = read('LAB_USERNAME');
  const password = read('LAB_PASSWORD');
  const caseReference = read('CASE_REFERENCE');
  if (
    baseUrl === undefined ||
    username === undefined ||
    password === undefined ||
    caseReference === undefined
  ) {
    const missing = [
      ['BASE_URL', baseUrl],
      ['LAB_USERNAME', username],
      ['LAB_PASSWORD', password],
      ['CASE_REFERENCE', caseReference],
    ]
      .filter(([, value]) => value === undefined)
      .map(([name]) => name);
    throw new Error(
      `Set ${missing.join(', ')} in the environment before running the tests (README.md, section 2).`,
    );
  }
  return { baseUrl, username, password, caseReference };
}
