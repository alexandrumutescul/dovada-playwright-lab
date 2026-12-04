// Dovadă keeps the signed-in session in the tab's sessionStorage, which Playwright's storageState does not save. The
// setup project saves it to a git-ignored file, and the context fixture puts it back before each page loads (the
// pattern of Playwright's authentication guide for session storage). The file holds your session's tokens: keep it
// local; Git ignores the .auth folder.
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export const SESSION_FILE = '.auth/session.json';

export interface SavedSession {
  origin: string;
  entries: Record<string, string>;
}

export function saveSession(session: SavedSession): void {
  mkdirSync(dirname(SESSION_FILE), { recursive: true });
  writeFileSync(SESSION_FILE, JSON.stringify(session), { encoding: 'utf8', mode: 0o600 });
  // The mode above applies only when the file is created; a file kept from an earlier run gets it here.
  chmodSync(SESSION_FILE, 0o600);
}

export function readSavedSession(): SavedSession {
  if (!existsSync(SESSION_FILE)) {
    throw new Error(
      `No saved session in ${SESSION_FILE}: run the scenarios with npm test or npm run test:examples, which run the setup project first.`,
    );
  }
  return JSON.parse(readFileSync(SESSION_FILE, 'utf8')) as SavedSession;
}

// Runs in the browser before the page's own scripts (context.addInitScript): it puts the saved entries back for the
// instance's origin only, and leaves alone an entry that the page has already set or renewed.
export function restoreSession(session: SavedSession): void {
  if (window.location.origin !== session.origin) {
    return;
  }
  for (const [key, value] of Object.entries(session.entries)) {
    if (window.sessionStorage.getItem(key) === null) {
      window.sessionStorage.setItem(key, value);
    }
  }
}
