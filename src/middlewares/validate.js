import { z } from 'zod';

export const validate = (schema) => (req, res, next) => {
  try {
    schema.parse(req.body);
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      const messages = error.errors.map((e) => `${e.path.join('.')}: ${e.message}`);
      return res.status(400).json({
        status: 'error',
        message: 'Dữ liệu không hợp lệ.',
        errors: messages,
      });
    }
    next(error);
  }
};

// ── Schemas ──────────────────────────────────────────────
export const registerSchema = z.object({
  name: z.string().min(2, 'Tên phải có ít nhất 2 ký tự'),
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
});

export const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

export const categorySchema = z.object({
  name: z.string().min(1, 'Tên danh mục không được trống'),
  slug: z.string().min(1, 'Slug không được trống').optional(),
  description: z.string().optional(),
  image: z.string().optional(),
});

export const productSchema = z.object({
  name: z.string().min(1, 'Tên sản phẩm không được trống'),
  description: z.string().min(10, 'Mô tả phải có ít nhất 10 ký tự'),
  price: z.number().positive('Giá phải lớn hơn 0'),
  stock: z.number().int().min(0, 'Tồn kho không được âm'),
  category: z.string().min(1, 'Danh mục không được trống'),
  images: z.array(z.string()).optional(),
});

export const cartItemSchema = z.object({
  productId: z.string().min(1, 'productId không được trống'),
  quantity: z.number().int().positive('Số lượng phải lớn hơn 0'),
});

export const orderSchema = z.object({
  shippingAddress: z.object({
    street: z.string().min(1),
    city: z.string().min(1),
    state: z.string().optional(),
    postalCode: z.string().min(1),
    country: z.string().min(1),
  }),
  paymentMethod: z.string().optional(),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5, 'Nhận xét phải có ít nhất 5 ký tự'),
});
