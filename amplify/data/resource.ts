import { a, defineData, type ClientSchema } from '@aws-amplify/backend';

const schema = a.schema({
  OrderStatus: a.enum([
    'PENDING',
    'PAYMENT_CONFIRMED',
    'ACCEPTED',
    'PICKING',
    'PACKING',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
  ]),

  Category: a
    .model({
      name: a.string().required(),
      nameMalayalam: a.string(),
      slug: a.string().required(),
      imageUrl: a.string(),
      sortOrder: a.integer(),
      isActive: a.boolean().default(true),
    })
    .authorization((allow) => [
      allow.publicApiKey().to(['read', 'create', 'update', 'delete']),
    ]),

  Product: a
    .model({
      name: a.string().required(),
      searchAliases: a.string(),
      brand: a.string(),
      description: a.string(),
      categoryId: a.string().required(),
      imageUrl: a.string(),
      unit: a.string().required(),
      mrp: a.float().required(),
      sellingPrice: a.float().required(),
      discountPercent: a.integer().default(0),
      stockQty: a.integer().required().default(0),
      isActive: a.boolean().default(true),
    })
    .authorization((allow) => [
      allow.publicApiKey().to(['read', 'create', 'update', 'delete']),
    ]),

  Banner: a
    .model({
      title: a.string().required(),
      subtitle: a.string(),
      tag: a.string(),
      imageUrl: a.string().required(),
      targetCategory: a.string(),
      isActive: a.boolean().default(true),
      sortOrder: a.integer().default(0),
    })
    .authorization((allow) => [
      allow.publicApiKey().to(['read', 'create', 'update', 'delete']),
    ]),

  Coupon: a
    .model({
      code: a.string().required(),
      description: a.string(),
      discountPercent: a.integer().required(),
      maxDiscount: a.float().required(),
      minOrderValue: a.float().required(),
      isActive: a.boolean().default(true),
    })
    .authorization((allow) => [
      allow.publicApiKey().to(['read', 'create', 'update', 'delete']),
    ]),

  DeliveryZone: a
    .model({
      pincode: a.string().required(),
      areaName: a.string().required(),
      etaMinutes: a.integer().default(15),
      deliveryFee: a.float().default(25),
      freeDeliveryAbove: a.float().default(299),
      isActive: a.boolean().default(true),
    })
    .authorization((allow) => [
      allow.publicApiKey().to(['read', 'create', 'update', 'delete']),
    ]),

  Order: a
    .model({
      orderNumber: a.string().required(),
      customerName: a.string().required(),
      phoneNumber: a.string().required(),
      deliveryAddress: a.string().required(),
      pincode: a.string(),
      itemsJson: a.string().required(),
      subtotal: a.float().required(),
      discountAmount: a.float().default(0),
      deliveryFee: a.float().default(0),
      grandTotal: a.float().required(),
      couponCode: a.string(),
      status: a.ref('OrderStatus'),
      paymentMethod: a.string(),
      paymentStatus: a.string().default('PENDING'),
      deliveryPartnerId: a.string(),
      deliveryPartnerName: a.string(),
      deliveryPartnerPhone: a.string(),
      deliveryOtp: a.string(),
      driverLat: a.float(),
      driverLng: a.float(),
      driverUpdatedAt: a.string(),
    })
    .authorization((allow) => [
      allow.publicApiKey().to(['create', 'read', 'update']),
    ]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
    apiKeyAuthorizationMode: { expiresInDays: 30 },
  },
});