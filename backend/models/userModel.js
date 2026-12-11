import { query } from '../config/db.js';

export function mapUserRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
  };
}

export async function findByEmail(email) {
  const result = await query(
    `SELECT id, name, email, password, role, created_at
     FROM users
     WHERE LOWER(email) = LOWER($1)
     LIMIT 1`,
    [email]
  );
  return result.rows[0] || null;
}

export async function findById(id) {
  const result = await query(
    `SELECT id, name, email, role, created_at
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [id]
  );
  return mapUserRow(result.rows[0]);
}

export async function createUser({ name, email, passwordHash, role = 'user' }) {
  const safeRole = role === 'admin' ? 'admin' : 'user';
  const result = await query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, LOWER($2), $3, $4)
     RETURNING id, name, email, role, created_at`,
    [name, email, passwordHash, safeRole]
  );
  return mapUserRow(result.rows[0]);
}

export async function countUsers() {
  const result = await query(`SELECT COUNT(*)::int AS total FROM users`);
  return result.rows[0].total;
}
