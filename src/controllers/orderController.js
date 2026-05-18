import Order from '../models/Order.js';
import Cart from '../models/Cart.js';

export const createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name price images stock');
    if (!cart || cart.items.length === 0) {
      res.status(400); throw new Error('Giỏ hàng trống.');
    }

    for (const item of cart.items) {
      if (item.product.stock < item.quantity) {
        res.status(400);
        throw new Error(`Sản phẩm "${item.product.name}" không đủ số lượng trong kho.`);
      }
    }

    const items = cart.items.map((i) => ({
      product: i.product._id,
      name: i.product.name,
      price: i.price,
      quantity: i.quantity,
      image: i.product.images?.[0] || '',
    }));
    const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const order = await Order.create({ user: req.user._id, items, totalAmount, shippingAddress, paymentMethod });
    cart.items = [];
    await cart.save();

    res.status(201).json({ status: 'success', data: { order } });
  } catch (error) { next(error); }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
    res.json({ status: 'success', count: orders.length, data: { orders } });
  } catch (error) { next(error); }
};

export const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) { res.status(404); throw new Error('Đơn hàng không tồn tại.'); }
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403); throw new Error('Không có quyền xem đơn hàng này.');
    }
    res.json({ status: 'success', data: { order } });
  } catch (error) { next(error); }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      res.status(400); throw new Error('Trạng thái không hợp lệ.');
    }
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        status,
        ...(status === 'delivered' && { isDelivered: true, deliveredAt: new Date() }),
      },
      { new: true }
    );
    if (!order) { res.status(404); throw new Error('Đơn hàng không tồn tại.'); }
    res.json({ status: 'success', data: { order } });
  } catch (error) { next(error); }
};
