import bcrypt from 'bcryptjs';
import { query, queryOne } from '../db';
import type { User } from '../types';

export interface CreateUserInput {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  zip: string;
  phone?: string;
}

export async function createUser(input: CreateUserInput): Promise<User> {
  const password_hash = await bcrypt.hash(input.password, 12);

  const users = await query<User>(
    `INSERT INTO users (
      email, password_hash, first_name, last_name,
      address_line1, address_line2, city, state, zip, phone
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
    RETURNING *`,
    [
      input.email.toLowerCase().trim(),
      password_hash,
      input.first_name,
      input.last_name,
      input.address_line1,
      input.address_line2 ?? null,
      input.city,
      input.state,
      input.zip,
      input.phone ?? null,
    ]
  );
  return users[0];
}

export async function findUserByEmail(email: string): Promise<User | null> {
  return queryOne<User>('SELECT * FROM users WHERE email = $1', [
    email.toLowerCase().trim(),
  ]);
}

export async function findUserById(id: string): Promise<User | null> {
  return queryOne<User>('SELECT * FROM users WHERE id = $1', [id]);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function updateStripeCustomer(
  userId: string,
  stripeCustomerId: string
): Promise<void> {
  await query('UPDATE users SET stripe_customer_id = $1 WHERE id = $2', [
    stripeCustomerId,
    userId,
  ]);
}

export async function updateSubscriptionStatus(
  userId: string,
  status: User['subscription_status']
): Promise<void> {
  await query('UPDATE users SET subscription_status = $1 WHERE id = $2', [
    status,
    userId,
  ]);
}
