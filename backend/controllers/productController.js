import * as productModel from '../models/productModel.js';
import { DEFAULT_CATEGORIES, parsePositiveInt, validateProductInput } from '../utils/validators.js';

export async function getProducts(req, res, next) {
  try {
    const { search, category, sort, featured, limit } = req.query;
    const products = await productModel.findAll({
      search,
      category,
      sort,
      featured,
      limit,
    });
    res.json({ products });
  } catch (err) {
    next(err);
  }
}

export async function getCategories(req, res, next) {
  try {
    const dbCategories = await productModel.findCategories();
    const map = new Map(dbCategories.map((c) => [c.category, c.count]));
    for (const def of DEFAULT_CATEGORIES) {
      if (!map.has(def)) {
        map.set(def, 0);
      }
    }
    const categories = Array.from(map.entries()).map(([name, count]) => ({ name, count }));
    res.json({ categories });
  } catch (err) {
    next(err);
  }
}

export async function getProductById(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'Invalid product ID.' });
    }

    const product = await productModel.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const relatedProducts = await productModel.findRelated(product.category, product.id, 4);
    res.json({ product, relatedProducts });
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const { isValid, errors, data } = validateProductInput(req.body);
    if (!isValid) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const product = await productModel.createProduct(data);
    res.status(201).json({ product, message: 'Product created successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'Invalid product ID.' });
    }

    const existing = await productModel.findById(id);
    if (!existing) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const { isValid, errors, data } = validateProductInput(req.body);
    if (!isValid) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const product = await productModel.updateProduct(id, data);
    res.json({ product, message: 'Product updated successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'Invalid product ID.' });
    }

    const deleted = await productModel.deleteProduct(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    next(err);
  }
}
