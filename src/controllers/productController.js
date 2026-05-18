import Product from '../models/Product.js';

export const getProducts = async (req, res, next) => {
  try {
    const { category, minPrice, maxPrice, search, page = 1, limit = 10 } = req.query;
    const filter = { isActive: true };

    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (search) filter.$text = { $search: search };

    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(filter).populate('category', 'name slug').sort('-createdAt').skip(skip).limit(Number(limit)),
      Product.countDocuments(filter),
    ]);

    res.json({
      status: 'success',
      data: { products },
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) { next(error); }
};

export const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name slug');
    if (!product) { res.status(404); throw new Error('Sản phẩm không tồn tại.'); }
    res.json({ status: 'success', data: { product } });
  } catch (error) { next(error); }
};

export const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    await product.populate('category', 'name slug');
    res.status(201).json({ status: 'success', data: { product } });
  } catch (error) { next(error); }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('category', 'name slug');
    if (!product) { res.status(404); throw new Error('Sản phẩm không tồn tại.'); }
    res.json({ status: 'success', data: { product } });
  } catch (error) { next(error); }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) { res.status(404); throw new Error('Sản phẩm không tồn tại.'); }
    res.json({ status: 'success', message: 'Xóa sản phẩm thành công.' });
  } catch (error) { next(error); }
};
