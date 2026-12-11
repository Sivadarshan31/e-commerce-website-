import { query } from '../config/db.js';

export function mapProductRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: Number(row.price),
    category: row.category,
    image: row.image,
    stock: row.stock,
    isFeatured: row.is_featured,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function findAll({ search, category, sort, featured, limit } = {}) {
  const conditions = [];
  const params = [];

  if (search && search.trim()) {
    params.push(`%${search.trim()}%`);
    conditions.push(
      `(name ILIKE $${params.length} OR description ILIKE $${params.length} OR category ILIKE $${params.length})`
    );
  }

  if (category && category !== 'All') {
    params.push(category);
    conditions.push(`LOWER(category) = LOWER($${params.length})`);
  }

  if (featured === true || featured === 'true') {
    conditions.push(`is_featured = TRUE`);
  }

  let orderBy = 'created_at DESC, id DESC';
  if (sort === 'price_asc') {
    orderBy = 'price ASC, id ASC';
  } else if (sort === 'price_desc') {
    orderBy = 'price DESC, id DESC';
  } else if (sort === 'newest') {
    orderBy = 'created_at DESC, id DESC';
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  let limitClause = '';
  if (limit && Number.isInteger(Number(limit)) && Number(limit) > 0) {
    params.push(Number(limit));
    limitClause = `LIMIT $${params.length}`;
  }

  const result = await query(
    `SELECT id, name, description, price, category, image, stock, is_featured, created_at, updated_at
     FROM products
     ${whereClause}
     ORDER BY ${orderBy}
     ${limitClause}`,
    params
  );

  return result.rows.map(mapProductRow);
}

export async function findById(id) {
  const result = await query(
    `SELECT id, name, description, price, category, image, stock, is_featured, created_at, updated_at
     FROM products
     WHERE id = $1
     LIMIT 1`,
    [id]
  );
  return mapProductRow(result.rows[0]);
}

export async function findRelated(category, excludeId, limit = 4) {
  const result = await query(
    `SELECT id, name, description, price, category, image, stock, is_featured, created_at, updated_at
     FROM products
     WHERE LOWER(category) = LOWER($1) AND id <> $2
     ORDER BY created_at DESC
     LIMIT $3`,
    [category, excludeId, limit]
  );
  return result.rows.map(mapProductRow);
}

export async function findCategories() {
  const result = await query(
    `SELECT category, COUNT(*)::int AS count
     FROM products
     GROUP BY category
     ORDER BY category ASC`
  );
  return result.rows;
}

export async function createProduct({ name, description, price, category, image, stock, isFeatured }) {
  const result = await query(
    `INSERT INTO products (name, description, price, category, image, stock, is_featured)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, name, description, price, category, image, stock, is_featured, created_at, updated_at`,
    [name, description, price, category, image, stock, Boolean(isFeatured)]
  );
  return mapProductRow(result.rows[0]);
}

export async function updateProduct(id, { name, description, price, category, image, stock, isFeatured }) {
  const result = await query(
    `UPDATE products
     SET name = $1,
         description = $2,
         price = $3,
         category = $4,
         image = $5,
         stock = $6,
         is_featured = $7
     WHERE id = $8
     RETURNING id, name, description, price, category, image, stock, is_featured, created_at, updated_at`,
    [name, description, price, category, image, stock, Boolean(isFeatured), id]
  );
  return mapProductRow(result.rows[0]);
}

export async function deleteProduct(id) {
  const result = await query(`DELETE FROM products WHERE id = $1 RETURNING id`, [id]);
  return result.rowCount > 0;
}

export async function countProducts() {
  const result = await query(`SELECT COUNT(*)::int AS total FROM products`);
  return result.rows[0].total;
}
