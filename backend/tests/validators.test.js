import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidEmail,
  parsePositiveInt,
  validateProductInput,
  validateShippingAddress,
} from '../utils/validators.js';

test('isValidEmail validates standard email addresses', () => {
  assert.equal(isValidEmail('alex@example.com'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail(''), false);
});

test('parsePositiveInt rejects non-positive or non-numeric IDs', () => {
  assert.equal(parsePositiveInt('42'), 42);
  assert.equal(parsePositiveInt('0'), null);
  assert.equal(parsePositiveInt('-3'), null);
  assert.equal(parsePositiveInt('abc'), null);
  assert.equal(parsePositiveInt('12abc'), null);
});

test('validateProductInput enforces required fields and numeric bounds', () => {
  const valid = validateProductInput({
    name: 'Ceramic Lamp',
    description: 'Handcrafted matte ceramic bedside lamp.',
    price: 89.5,
    category: 'Home & Living',
    image: '/images/products/lamp.png',
    stock: 10,
    isFeatured: true,
  });
  assert.equal(valid.isValid, true);
  assert.equal(valid.data.price, 89.5);

  const invalid = validateProductInput({
    name: 'A',
    description: 'Short',
    price: -5,
    category: '',
    image: '',
    stock: 1.5,
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.length >= 4);
});

test('validateShippingAddress checks required delivery details', () => {
  const valid = validateShippingAddress({
    fullName: 'Alex Morgan',
    email: 'alex@example.com',
    phone: '+1 415 555 0142',
    address: '418 Valencia Street',
    city: 'San Francisco',
    postalCode: '94103',
  });
  assert.equal(valid.isValid, true);

  const missing = validateShippingAddress({
    fullName: 'A',
    email: 'bad',
    phone: '12',
    address: 'No',
    city: '',
    postalCode: '',
  });
  assert.equal(missing.isValid, false);
});
