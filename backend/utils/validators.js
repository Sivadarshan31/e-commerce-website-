export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const DEFAULT_CATEGORIES = [
  'Electronics',
  'Fashion',
  'Accessories',
  'Home & Living',
];

export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function parsePositiveInt(value) {
  const str = String(value ?? '').trim();
  if (!/^\d+$/.test(str)) return null;
  const num = Number(str);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

export function validateProductInput(body) {
  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const category = typeof body.category === 'string' ? body.category.trim() : '';
  const image = typeof body.image === 'string' ? body.image.trim() : '';
  const price = Number(body.price);
  const stock = Number(body.stock);
  const isFeatured = Boolean(body.isFeatured ?? body.is_featured ?? false);

  if (!name || name.length < 2) {
    errors.push('Product name must be at least 2 characters long.');
  }
  if (!description || description.length < 10) {
    errors.push('Product description must be at least 10 characters long.');
  }
  if (!category) {
    errors.push('Product category is required.');
  }
  if (!image) {
    errors.push('Product image URL or path is required.');
  }
  if (!Number.isFinite(price) || price < 0) {
    errors.push('Product price must be a valid non-negative number.');
  }
  if (!Number.isInteger(stock) || stock < 0) {
    errors.push('Product stock must be a valid non-negative integer.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: {
      name,
      description,
      price: Number(price.toFixed(2)),
      category,
      image,
      stock,
      isFeatured,
    },
  };
}

export function validateShippingAddress(addr) {
  const errors = [];
  if (!addr || typeof addr !== 'object') {
    return { isValid: false, errors: ['Shipping address is required.'], data: null };
  }

  const fullName = typeof addr.fullName === 'string' ? addr.fullName.trim() : '';
  const email = typeof addr.email === 'string' ? addr.email.trim().toLowerCase() : '';
  const phone = typeof addr.phone === 'string' ? addr.phone.trim() : '';
  const address = typeof addr.address === 'string' ? addr.address.trim() : '';
  const city = typeof addr.city === 'string' ? addr.city.trim() : '';
  const postalCode = typeof addr.postalCode === 'string' ? addr.postalCode.trim() : '';

  if (fullName.length < 2) errors.push('Full name is required.');
  if (!isValidEmail(email)) errors.push('Valid email address is required.');
  if (phone.length < 7) errors.push('Valid phone number is required.');
  if (address.length < 5) errors.push('Delivery address is required.');
  if (city.length < 2) errors.push('City is required.');
  if (postalCode.length < 3) errors.push('Postal code is required.');

  return {
    isValid: errors.length === 0,
    errors,
    data: { fullName, email, phone, address, city, postalCode },
  };
}
