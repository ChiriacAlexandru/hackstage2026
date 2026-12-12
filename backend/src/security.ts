import { randomBytes, scrypt as scryptCallback, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
const scrypt = promisify(scryptCallback);
export const token = () => randomBytes(32).toString('hex');
export const digest = (v: string) => createHash('sha256').update(v).digest('hex');
export async function hashPassword(password: string) {
 const salt = randomBytes(16).toString('hex');
 return `${salt}:${(await scrypt(password,salt,64) as Buffer).toString('hex')}`;
}
export async function verifyPassword(password: string, hash: string) {
 const [salt,value] = hash.split(':');
 const actual = await scrypt(password,salt,64) as Buffer; const expected=Buffer.from(value,'hex');
 return actual.length === expected.length && timingSafeEqual(actual,expected);
}
