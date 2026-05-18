export const typeDefs = `#graphql
  # ── Scalars & shared types ──────────────────────────────
  type PageInfo {
    page: Int!
    limit: Int!
    total: Int!
    pages: Int!
  }

  # ── User ────────────────────────────────────────────────
  type User {
    _id: ID!
    name: String!
    email: String!
    role: String!
    avatar: String
    createdAt: String
  }

  type AuthPayload {
    user: User!
    token: String!
  }

  # ── Category ────────────────────────────────────────────
  type Category {
    _id: ID!
    name: String!
    slug: String!
    description: String
    image: String
    createdAt: String
  }

  # ── Product ─────────────────────────────────────────────
  type Product {
    _id: ID!
    name: String!
    description: String!
    price: Float!
    stock: Int!
    category: Category
    images: [String]
    rating: Float
    numReviews: Int
    isActive: Boolean
    createdAt: String
  }

  type ProductsResult {
    products: [Product!]!
    pageInfo: PageInfo!
  }

  # ── Review ──────────────────────────────────────────────
  type Review {
    _id: ID!
    user: User!
    product: Product!
    rating: Int!
    comment: String!
    createdAt: String
  }

  # ── Cart ────────────────────────────────────────────────
  type CartItem {
    product: Product!
    quantity: Int!
    price: Float!
  }

  type Cart {
    _id: ID!
    user: User!
    items: [CartItem!]!
    totalAmount: Float!
  }

  # ── Order ───────────────────────────────────────────────
  type OrderItem {
    product: ID!
    name: String!
    price: Float!
    quantity: Int!
    image: String
  }

  type ShippingAddress {
    street: String!
    city: String!
    state: String
    postalCode: String!
    country: String!
  }

  type Order {
    _id: ID!
    user: User!
    items: [OrderItem!]!
    totalAmount: Float!
    status: String!
    shippingAddress: ShippingAddress!
    paymentMethod: String
    isPaid: Boolean!
    isDelivered: Boolean!
    createdAt: String
  }

  # ── Inputs ──────────────────────────────────────────────
  input RegisterInput {
    name: String!
    email: String!
    password: String!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input UpdateProfileInput {
    name: String
    avatar: String
    password: String
  }

  input CategoryInput {
    name: String!
    slug: String
    description: String
    image: String
  }

  input ProductInput {
    name: String!
    description: String!
    price: Float!
    stock: Int!
    category: ID!
    images: [String]
  }

  input ProductFilterInput {
    category: ID
    minPrice: Float
    maxPrice: Float
    search: String
  }

  input PaginationInput {
    page: Int = 1
    limit: Int = 10
  }

  input ShippingAddressInput {
    street: String!
    city: String!
    state: String
    postalCode: String!
    country: String!
  }

  # ── Queries ─────────────────────────────────────────────
  type Query {
    # Auth
    me: User

    # Users (admin)
    users: [User!]!

    # Categories
    categories: [Category!]!
    category(id: ID!): Category

    # Products
    products(filter: ProductFilterInput, pagination: PaginationInput): ProductsResult!
    product(id: ID!): Product

    # Cart
    cart: Cart

    # Orders
    orders: [Order!]!
    order(id: ID!): Order

    # Reviews
    productReviews(productId: ID!): [Review!]!
  }

  # ── Mutations ───────────────────────────────────────────
  type Mutation {
    # Auth
    register(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
    updateProfile(input: UpdateProfileInput!): User!

    # Categories (admin)
    createCategory(input: CategoryInput!): Category!
    updateCategory(id: ID!, input: CategoryInput!): Category!
    deleteCategory(id: ID!): Boolean!

    # Products (admin)
    createProduct(input: ProductInput!): Product!
    updateProduct(id: ID!, input: ProductInput!): Product!
    deleteProduct(id: ID!): Boolean!

    # Cart
    addToCart(productId: ID!, quantity: Int!): Cart!
    updateCartItem(productId: ID!, quantity: Int!): Cart!
    removeFromCart(productId: ID!): Cart!
    clearCart: Boolean!

    # Orders
    createOrder(shippingAddress: ShippingAddressInput!, paymentMethod: String): Order!

    # Reviews
    createReview(productId: ID!, rating: Int!, comment: String!): Review!
  }
`;
