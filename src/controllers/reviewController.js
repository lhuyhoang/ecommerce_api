import Review from '../models/Review.js';
import Product from '../models/Product.js';

export const createReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const productId = req.params.id;

    const product = await Product.findById(productId);
    if (!product) { res.status(404); throw new Error('Sản phẩm không tồn tại.'); }

    const existing = await Review.findOne({ user: req.user._id, product: productId });
    if (existing) { res.status(400); throw new Error('Bạn đã đánh giá sản phẩm này rồi.'); }

    const review = await Review.create({ user: req.user._id, product: productId, rating, comment });
    await review.populate('user', 'name avatar');

    const allReviews = await Review.find({ product: productId });
    product.numReviews = allReviews.length;
    product.rating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    await product.save();

    res.status(201).json({ status: 'success', data: { review } });
  } catch (error) { next(error); }
};

export const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.id }).populate('user', 'name avatar').sort('-createdAt');
    res.json({ status: 'success', count: reviews.length, data: { reviews } });
  } catch (error) { next(error); }
};
