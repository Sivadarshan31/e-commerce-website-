import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { initializeSchema, pool, query } from '../config/db.js';

dotenv.config();

const SAMPLE_PRODUCTS = [
  {
    name: 'Studio Wireless ANC Headphones',
    description:
      'Over-ear wireless headphones tuned for balanced studio clarity, featuring hybrid active noise cancellation, 36-hour battery life, and memory-foam lambskin ear cushions.',
    price: 249.0,
    category: 'Electronics',
    image: '/images/products/wireless-anc-headphones.jpg',
    stock: 18,
    isFeatured: true,
  },
  {
    name: 'Tactile Aluminum Mechanical Keyboard',
    description:
      'Compact 75% wireless mechanical keyboard milled from anodized aluminum with gasket-mounted tactile switches, PBT keycaps, and USB-C fast charging.',
    price: 165.0,
    category: 'Electronics',
    image: '/images/products/mechanical-keyboard.jpg',
    stock: 14,
    isFeatured: true,
  },
  {
    name: 'Linear LED Architectural Desk Lamp',
    description:
      'Precision-balanced matte black desk lamp offering stepless dimming, adjustable warm-to-neutral color temperature, and glare-free optical diffusion.',
    price: 118.0,
    category: 'Electronics',
    image: '/images/products/minimalist-desk-lamp.jpg',
    stock: 22,
    isFeatured: false,
  },
  {
    name: 'Knit Acoustic Portable Speaker',
    description:
      'Compact Bluetooth 5.3 speaker wrapped in acoustic woven fabric with 360-degree omnidirectional sound, IP67 splash resistance, and 18-hour playback.',
    price: 135.0,
    category: 'Electronics',
    image: '/images/products/portable-bluetooth-speaker.jpg',
    stock: 16,
    isFeatured: false,
  },
  {
    name: 'Fine Merino Wool Crewneck Sweater',
    description:
      'Breathable mid-weight crewneck knit from 100% extra-fine Australian merino wool with reinforced ribbed cuffs and a clean everyday silhouette.',
    price: 128.0,
    category: 'Fashion',
    image: '/images/products/merino-crewneck-sweater.jpg',
    stock: 24,
    isFeatured: true,
  },
  {
    name: 'Heavyweight Twill Overshirt',
    description:
      'Structured everyday overshirt cut from 11oz organic cotton twill with matte horn buttons, dual chest pockets, and subtle felled seam construction.',
    price: 145.0,
    category: 'Fashion',
    image: '/images/products/structured-cotton-overshirt.jpg',
    stock: 15,
    isFeatured: false,
  },
  {
    name: 'Relaxed Tailored Linen Trousers',
    description:
      'Lightweight European flax linen trousers featuring a single front pleat, internal drawcord waist, and crisp tapered drape for warm-weather wear.',
    price: 112.0,
    category: 'Fashion',
    image: '/images/products/tailored-linen-trousers.jpg',
    stock: 20,
    isFeatured: false,
  },
  {
    name: 'Waxed Organic Canvas Day Tote',
    description:
      'Structured 16oz water-repellent waxed canvas carryall with vegetable-tanned bridle leather handles, padded 16-inch laptop sleeve, and brass hardware.',
    price: 78.0,
    category: 'Fashion',
    image: '/images/products/organic-canvas-tote.jpg',
    stock: 30,
    isFeatured: false,
  },
  {
    name: 'Brushed Steel Field Watch 38mm',
    description:
      'Minimalist 316L brushed stainless steel watch with sapphire crystal, Swiss quartz movement, 100m water resistance, and quick-release Italian calfskin strap.',
    price: 195.0,
    category: 'Accessories',
    image: '/images/products/minimalist-quartz-watch.jpg',
    stock: 12,
    isFeatured: true,
  },
  {
    name: 'Full-Grain Vegetable-Tanned Bifold',
    description:
      'Slim everyday wallet crafted from full-grain vegetable-tanned leather that develops a rich natural patina, fitted with six card slots and full-length bill pocket.',
    price: 68.0,
    category: 'Accessories',
    image: '/images/products/full-grain-leather-wallet.jpg',
    stock: 28,
    isFeatured: false,
  },
  {
    name: 'Handcrafted Acetate Polarized Sunglasses',
    description:
      'Classic architectural frame carved from plant-based Mazzucchelli cellulose acetate with anti-reflective polarized CR-39 UV400 lenses.',
    price: 140.0,
    category: 'Accessories',
    image: '/images/products/polarized-acetate-sunglasses.jpg',
    stock: 19,
    isFeatured: false,
  },
  {
    name: 'Matte Stoneware Pour-Over Coffee Set',
    description:
      'Wheel-thrown ceramic coffee dripper and matching 500ml server finished in satin mineral glaze, designed for clean thermal retention and even extraction.',
    price: 74.0,
    category: 'Home & Living',
    image: '/images/products/stoneware-pour-over-set.jpg',
    stock: 21,
    isFeatured: false,
  },
  {
    name: 'Hand-Thrown Ribbed Ceramic Vase',
    description:
      'Architectural stoneware vessel with subtle horizontal ribbing and unglazed raw clay foot, sized for dried botanicals or fresh seasonal stems.',
    price: 56.0,
    category: 'Home & Living',
    image: '/images/products/ceramic-table-vase.jpg',
    stock: 25,
    isFeatured: false,
  },
  {
    name: 'Stonewashed Belgian Linen Throw',
    description:
      'Generously sized living room throw woven from pure Belgian flax and stonewashed for immediate softness with delicate natural fringe edges.',
    price: 110.0,
    category: 'Home & Living',
    image: '/images/products/linen-throw-blanket.jpg',
    stock: 17,
    isFeatured: false,
  },
];

async function seed() {
  try {
    console.log('Initializing PostgreSQL schema...');
    await initializeSchema();

    const adminPasswordHash = await bcrypt.hash('Admin@1234', 10);
    const customerPasswordHash = await bcrypt.hash('Customer@1234', 10);

    const adminRes = await query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, 'admin')
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id, email`,
      ['Nova Store Admin', 'admin@novastore.com', adminPasswordHash]
    );
    const adminId = adminRes.rows[0].id;

    const customerRes = await query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, 'user')
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id, email`,
      ['Alex Morgan', 'alex@example.com', customerPasswordHash]
    );
    const customerId = customerRes.rows[0].id;

    const existingProductsRes = await query(`SELECT COUNT(*)::int AS count FROM products`);
    if (existingProductsRes.rows[0].count === 0) {
      for (const product of SAMPLE_PRODUCTS) {
        await query(
          `INSERT INTO products (name, description, price, category, image, stock, is_featured)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            product.name,
            product.description,
            product.price,
            product.category,
            product.image,
            product.stock,
            product.isFeatured,
          ]
        );
      }
      console.log(`Seeded ${SAMPLE_PRODUCTS.length} products.`);
    } else {
      console.log('Products already exist; skipping product insert.');
    }

    const existingOrdersRes = await query(`SELECT COUNT(*)::int AS count FROM orders`);
    if (existingOrdersRes.rows[0].count === 0) {
      const productsRes = await query(
        `SELECT id, name, price, image FROM products ORDER BY id ASC LIMIT 3`
      );
      const p1 = productsRes.rows[0];
      const p2 = productsRes.rows[1];
      const p3 = productsRes.rows[2];

      if (p1 && p2) {
        const order1Total = Number(p1.price) + Number(p2.price);
        const order1Res = await query(
          `INSERT INTO orders (
             order_number, user_id, shipping_address, total_amount,
             payment_method, payment_status, order_status
           )
           VALUES ($1, $2, $3::jsonb, $4, 'Cash on Delivery', 'Pending', 'Shipped')
           RETURNING id`,
          [
            'NV-261201-DEMO01',
            customerId,
            JSON.stringify({
              fullName: 'Alex Morgan',
              email: 'alex@example.com',
              phone: '+1 (415) 555-0142',
              address: '418 Valencia Street, Apt 4B',
              city: 'San Francisco',
              postalCode: '94103',
            }),
            order1Total.toFixed(2),
          ]
        );
        const o1Id = order1Res.rows[0].id;
        await query(
          `INSERT INTO order_items (order_id, product_id, product_name, product_image, unit_price, quantity)
           VALUES ($1, $2, $3, $4, $5, 1), ($1, $6, $7, $8, $9, 1)`,
          [o1Id, p1.id, p1.name, p1.image, p1.price, p2.id, p2.name, p2.image, p2.price]
        );
        await query(
          `INSERT INTO order_status_history (order_id, status, note, changed_by)
           VALUES
             ($1, 'Pending', 'Order placed via Cash on Delivery.', $2),
             ($1, 'Confirmed', 'Order verified and confirmed by warehouse.', $3),
             ($1, 'Processing', 'Items packed for dispatch.', $3),
             ($1, 'Shipped', 'Handed over to regional courier.', $3)`,
          [o1Id, customerId, adminId]
        );
      }

      if (p3) {
        const order2Res = await query(
          `INSERT INTO orders (
             order_number, user_id, shipping_address, total_amount,
             payment_method, payment_status, order_status
           )
           VALUES ($1, $2, $3::jsonb, $4, 'Cash on Delivery', 'Pending', 'Pending')
           RETURNING id`,
          [
            'NV-261210-DEMO02',
            customerId,
            JSON.stringify({
              fullName: 'Alex Morgan',
              email: 'alex@example.com',
              phone: '+1 (415) 555-0142',
              address: '418 Valencia Street, Apt 4B',
              city: 'San Francisco',
              postalCode: '94103',
            }),
            Number(p3.price).toFixed(2),
          ]
        );
        const o2Id = order2Res.rows[0].id;
        await query(
          `INSERT INTO order_items (order_id, product_id, product_name, product_image, unit_price, quantity)
           VALUES ($1, $2, $3, $4, $5, 1)`,
          [o2Id, p3.id, p3.name, p3.image, p3.price]
        );
        await query(
          `INSERT INTO order_status_history (order_id, status, note, changed_by)
           VALUES ($1, 'Pending', 'Order placed via Cash on Delivery.', $2)`,
          [o2Id, customerId]
        );
      }
      console.log('Seeded sample orders.');
    }

    console.log('Database seed complete.');
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seed();
