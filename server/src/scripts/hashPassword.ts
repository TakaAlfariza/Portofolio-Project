import { hashPassword } from '../utils/passwordHash.js';

const input = process.argv[2];
if (!input) {
  console.error('Usage: npm --prefix server run hash-password -- <plain-password>');
  process.exit(1);
}

console.log(hashPassword(input));
