import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

export const getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name price images stock');
    if (!cart) return res.json({ status: 'success', data: { cart: { items: [], totalAmount: 0 } } });
    res.json({ status: 'success', data: { cart } });
  } catch (error) { next(error); }
};

export const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const product = await Product.findById(productId);
    if (!product) { res.status(404); throw new Error('Sản phẩm không tồn tại.'); }
    if (product.stock < quantity) { res.status(400); throw new Error('Sản phẩm không đủ số lượng trong kho.'); }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });

    const existingItem = cart.items.find((i) => i.product.toString() === productId);
    if (existingItem) {
      existingItem.quantity += quantity;
      existingItem.price = product.price;
    } else {
      cart.items.push({ product: productId, quantity, price: product.price });
    }
    await cart.save();
    await cart.populate('items.product', 'name price images stock');
    res.json({ status: 'success', data: { cart } });
  } catch (error) { next(error); }
};

export const updateCartItem = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) { res.status(404); throw new Error('Giỏ hàng không tồn tại.'); }

    const item = cart.items.find((i) => i.product.toString() === productId);
    if (!item) { res.status(404); throw new Error('Sản phẩm không có trong giỏ hàng.'); }

    if (quantity <= 0) {
      cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    } else {
      item.quantity = quantity;
    }
    await cart.save();
    await cart.populate('items.product', 'name price images stock');
    res.json({ status: 'success', data: { cart } });
  } catch (error) { next(error); }
};

export const removeFromCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) { res.status(404); throw new Error('Giỏ hàng không tồn tại.'); }
    cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
    await cart.save();
    res.json({ status: 'success', message: 'Đã xóa sản phẩm khỏi giỏ hàng.' });
  } catch (error) { next(error); }
};

export const clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    res.json({ status: 'success', message: 'Đã xóa toàn bộ giỏ hàng.' });
  } catch (error) { next(error); }
};
