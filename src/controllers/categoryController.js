import Category from '../models/Category.js';

const slugify = (str) => str.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort('name');
    res.json({ status: 'success', count: categories.length, data: { categories } });
  } catch (error) { next(error); }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, description, image } = req.body;
    const slug = req.body.slug || slugify(name);
    const category = await Category.create({ name, slug, description, image });
    res.status(201).json({ status: 'success', data: { category } });
  } catch (error) { next(error); }
};

export const updateCategory = async (req, res, next) => {
  try {
    const { name, description, image } = req.body;
    const update = { description, image };
    if (name) { update.name = name; update.slug = req.body.slug || slugify(name); }
    const category = await Category.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!category) { res.status(404); throw new Error('Danh mục không tồn tại.'); }
    res.json({ status: 'success', data: { category } });
  } catch (error) { next(error); }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) { res.status(404); throw new Error('Danh mục không tồn tại.'); }
    res.json({ status: 'success', message: 'Xóa danh mục thành công.' });
  } catch (error) { next(error); }
};
