import { GraphQLError } from 'graphql';
import User from '../../models/User.js';
import Category from '../../models/Category.js';
import Product from '../../models/Product.js';
import Cart from '../../models/Cart.js';
import Order from '../../models/Order.js';
import Review from '../../models/Review.js';
import { generateToken } from '../../config/jwt.js';

// Helpers
const requireAuth = (context) => {
  if (!context.user) throw new GraphQLError('Chưa đăng nhập.', { extensions: { code: 'UNAUTHENTICATED' } });
};
const requireAdmin = (context) => {
  requireAuth(context);
  if (context.user.role !== 'admin') throw new GraphQLError('Chỉ admin mới có quyền.', { extensions: { code: 'FORBIDDEN' } });
};
const slugify = (str) => str.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

// Resolvers
export const resolvers = {
  Query: {
    // Auth
    me: async (_, __, ctx) => { requireAuth(ctx); return ctx.user; },
    users: async (_, __, ctx) => { requireAdmin(ctx); return User.find().sort('-createdAt').exec(); },

    // Categories
    categories: () => Category.find().sort('name').exec(),
    category: (_, { id }) => Category.findById(id).exec(),

    // Products
    products: async (_, { filter = {}, pagination = {} }) => {
      const { category, minPrice, maxPrice, search } = filter;
      const { page = 1, limit = 10 } = pagination;
      const query = { isActive: true };
      if (category) query.category = category;
      if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = minPrice;
        if (maxPrice) query.price.$lte = maxPrice;
      }
      if (search) query.$text = { $search: search };
      const skip = (page - 1) * limit;
      const [products, total] = await Promise.all([
        Product.find(query).populate('category').sort('-createdAt').skip(skip).limit(limit),
        Product.countDocuments(query),
      ]);
      return { products, pageInfo: { page, limit, total, pages: Math.ceil(total / limit) } };
    },
    product: (_, { id }) => Product.findById(id).populate('category').exec(),

    // Cart
    cart: async (_, __, ctx) => {
      requireAuth(ctx);
      const cart = await Cart.findOne({ user: ctx.user._id }).populate('items.product');
      if (!cart) return { _id: null, user: ctx.user, items: [], totalAmount: 0 };
      return cart;
    },

    // Orders
    orders: async (_, __, ctx) => { requireAuth(ctx); return Order.find({ user: ctx.user._id }).populate('user').sort('-createdAt'); },
    order: async (_, { id }, ctx) => {
      requireAuth(ctx);
      const order = await Order.findById(id).populate('user');
      if (!order) throw new GraphQLError('Đơn hàng không tồn tại.', { extensions: { code: 'NOT_FOUND' } });
      if (order.user._id.toString() !== ctx.user._id.toString() && ctx.user.role !== 'admin')
        throw new GraphQLError('Không có quyền.', { extensions: { code: 'FORBIDDEN' } });
      return order;
    },

    // Reviews
    productReviews: (_, { productId }) => Review.find({ product: productId }).populate('user', 'name avatar').sort('-createdAt').exec(),
  },

  Mutation: {
    // Auth
    register: async (_, { input }) => {
      const { name, email, password } = input;
      const exists = await User.findOne({ email });
      if (exists) throw new GraphQLError('Email đã được sử dụng.', { extensions: { code: 'BAD_USER_INPUT' } });
      const user = await User.create({ name, email, password });
      const token = generateToken({ id: user._id, role: user.role });
      return { user, token };
    },
    login: async (_, { input }) => {
      const { email, password } = input;
      const user = await User.findOne({ email });
      if (!user || !(await user.comparePassword(password)))
        throw new GraphQLError('Email hoặc mật khẩu không đúng.', { extensions: { code: 'UNAUTHENTICATED' } });
      const token = generateToken({ id: user._id, role: user.role });
      return { user, token };
    },
    updateProfile: async (_, { input }, ctx) => {
      requireAuth(ctx);
      const user = await User.findById(ctx.user._id);
      if (input.name) user.name = input.name;
      if (input.avatar) user.avatar = input.avatar;
      if (input.password) user.password = input.password;
      await user.save();
      return user;
    },

    // Categories
    createCategory: async (_, { input }, ctx) => {
      requireAdmin(ctx);
      const slug = input.slug || slugify(input.name);
      return Category.create({ ...input, slug });
    },
    updateCategory: async (_, { id, input }, ctx) => {
      requireAdmin(ctx);
      const update = { ...input };
      if (input.name && !input.slug) update.slug = slugify(input.name);
      const cat = await Category.findByIdAndUpdate(id, update, { new: true });
      if (!cat) throw new GraphQLError('Danh mục không tồn tại.', { extensions: { code: 'NOT_FOUND' } });
      return cat;
    },
    deleteCategory: async (_, { id }, ctx) => {
      requireAdmin(ctx);
      const cat = await Category.findByIdAndDelete(id);
      if (!cat) throw new GraphQLError('Danh mục không tồn tại.', { extensions: { code: 'NOT_FOUND' } });
      return true;
    },

    // Products
    createProduct: async (_, { input }, ctx) => {
      requireAdmin(ctx);
      const product = await Product.create(input);
      return product.populate('category');
    },
    updateProduct: async (_, { id, input }, ctx) => {
      requireAdmin(ctx);
      const product = await Product.findByIdAndUpdate(id, input, { new: true }).populate('category');
      if (!product) throw new GraphQLError('Sản phẩm không tồn tại.', { extensions: { code: 'NOT_FOUND' } });
      return product;
    },
    deleteProduct: async (_, { id }, ctx) => {
      requireAdmin(ctx);
      await Product.findByIdAndUpdate(id, { isActive: false });
      return true;
    },

    // Cart
    addToCart: async (_, { productId, quantity }, ctx) => {
      requireAuth(ctx);
      const product = await Product.findById(productId);
      if (!product) throw new GraphQLError('Sản phẩm không tồn tại.', { extensions: { code: 'NOT_FOUND' } });
      if (product.stock < quantity) throw new GraphQLError('Không đủ tồn kho.', { extensions: { code: 'BAD_USER_INPUT' } });
      let cart = await Cart.findOne({ user: ctx.user._id });
      if (!cart) cart = new Cart({ user: ctx.user._id, items: [] });
      const existing = cart.items.find((i) => i.product.toString() === productId);
      if (existing) { existing.quantity += quantity; existing.price = product.price; }
      else cart.items.push({ product: productId, quantity, price: product.price });
      await cart.save();
      return cart.populate('items.product');
    },
    updateCartItem: async (_, { productId, quantity }, ctx) => {
      requireAuth(ctx);
      const cart = await Cart.findOne({ user: ctx.user._id });
      if (!cart) throw new GraphQLError('Giỏ hàng không tồn tại.', { extensions: { code: 'NOT_FOUND' } });
      const item = cart.items.find((i) => i.product.toString() === productId);
      if (!item) throw new GraphQLError('Sản phẩm không có trong giỏ.', { extensions: { code: 'NOT_FOUND' } });
      if (quantity <= 0) cart.items = cart.items.filter((i) => i.product.toString() !== productId);
      else item.quantity = quantity;
      await cart.save();
      return cart.populate('items.product');
    },
    removeFromCart: async (_, { productId }, ctx) => {
      requireAuth(ctx);
      const cart = await Cart.findOne({ user: ctx.user._id });
      if (!cart) throw new GraphQLError('Giỏ hàng không tồn tại.', { extensions: { code: 'NOT_FOUND' } });
      cart.items = cart.items.filter((i) => i.product.toString() !== productId);
      await cart.save();
      return cart.populate('items.product');
    },
    clearCart: async (_, __, ctx) => {
      requireAuth(ctx);
      await Cart.findOneAndUpdate({ user: ctx.user._id }, { items: [] });
      return true;
    },

    // Orders
    createOrder: async (_, { shippingAddress, paymentMethod = 'COD' }, ctx) => {
      requireAuth(ctx);
      const cart = await Cart.findOne({ user: ctx.user._id }).populate('items.product');
      if (!cart || cart.items.length === 0) throw new GraphQLError('Giỏ hàng trống.', { extensions: { code: 'BAD_USER_INPUT' } });
      const items = cart.items.map((i) => ({
        product: i.product._id, name: i.product.name, price: i.price,
        quantity: i.quantity, image: i.product.images?.[0] || '',
      }));
      const totalAmount = items.reduce((s, i) => s + i.price * i.quantity, 0);
      const order = await Order.create({ user: ctx.user._id, items, totalAmount, shippingAddress, paymentMethod });
      cart.items = [];
      await cart.save();
      return order.populate('user');
    },

    // Reviews
    createReview: async (_, { productId, rating, comment }, ctx) => {
      requireAuth(ctx);
      const product = await Product.findById(productId);
      if (!product) throw new GraphQLError('Sản phẩm không tồn tại.', { extensions: { code: 'NOT_FOUND' } });
      const existing = await Review.findOne({ user: ctx.user._id, product: productId });
      if (existing) throw new GraphQLError('Bạn đã đánh giá sản phẩm này.', { extensions: { code: 'BAD_USER_INPUT' } });
      const review = await Review.create({ user: ctx.user._id, product: productId, rating, comment });
      const all = await Review.find({ product: productId });
      product.numReviews = all.length;
      product.rating = all.reduce((s, r) => s + r.rating, 0) / all.length;
      await product.save();
      return review.populate([{ path: 'user', select: 'name avatar' }, { path: 'product', select: 'name' }]);
    },
  },

  // Field resolvers
  Cart: {
    totalAmount: (cart) => cart.items.reduce((s, i) => s + i.price * i.quantity, 0),
  },
};
