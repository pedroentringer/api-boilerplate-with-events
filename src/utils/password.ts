import { sha256 } from 'js-sha256';

export function passwordHash(password: string) {
  return sha256(password);
}

export function passwordVerify(passwordHash: string, userPasswordHash: string) {
  return passwordHash === userPasswordHash;
}
