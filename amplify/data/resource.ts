import { a, defineData, type ClientSchema } from '@aws-amplify/backend';
import { processOrder } from '../functions/process-order/resource';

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

  VerticalType: a.enum([
    'GROCERY',
    'FOOD',
    'LOCAL_SHOP',
    'MEDICAL',
    'ELECTRONICS',
    'TAXI',
    'REAL_ESTATE',
    'CONSTRUCTION',
    'TRAVEL',
    'ADS',
  ]),

  BookingStatus: a.enum([
    'ENQUIRY',
    'QUOTED',
    'CONFIRMED',
    'IN_PROGRESS',
    'COMPLETED',
    'CANCELLED',
  ]),

  Vertical: a
    .model({
      code: a.ref('VerticalType'),
      title: a.string().required(),
      titleMalayalam: a.string(),
      icon: a.string(),
      tagline: a.string(),
      isActive: a.boolean().default(true),
      sortOrder: a.integer().default(0),
    })
    .authorization((allow) => [allow.publicApiKey().to(['read', 'create', 'update', 'delete'])]),

  Store: a
    .model({
      name: a.string().required(),
      vertical: a.ref('VerticalType'),
      ownerName: a.string(),
      phone: a.string(),
      address: a.string().required(),
      pincode: a.string().required(),
      lat: a.float(),
      lng: a.float(),
      kycStatus: a.string().default('PENDING'),
      commissionPercent: a.float().default(10),
      rating: a.float().default(4.5),
      isActive: a.boolean().default(true),
      imageUrl: a.string(),
    })
    .authorization((allow) => [allow.publicApiKey().to(['read', 'create', 'update', 'delete'])]),

  Category: a
    .model({
      name: a.string().required(),
      nameMalayalam: a.string(),
      slug: a.string().required(),
      vertical: a.ref('VerticalType'),
      imageUrl: a.string(),
      sortOrder: a.integer(),
      isActive: a.boolean().default(true),
    })
    .authorization((allow) => [allow.publicApiKey().to(['read', 'create', 'update', 'delete'])]),
  Booking: a
    .model({
      bookingNumber: a.string().required(),
      vertical: a.ref('VerticalType').required(),
      listingId: a.string(),
      storeId: a.string(),
      customerName: a.string().required(),
      phoneNumber: a.string().required(),
      addressOrLocation: a.string().required(),
      pincode: a.string(),
      scheduledDate: a.string(),
      notes: a.string(),
      metadataJson: a.string(), // e.g. {"bhk":"2BHK","km":12,"workers":2}
      estimatedAmount: a.float().default(0),
      finalAmount: a.float().default(0),
      status: a.ref('BookingStatus'),
      assignedPartnerId: a.string(),
      assignedPartnerName: a.string(),
      paymentStatus: a.string().default('PENDING'),
      otp: a.string(),
    })
    .authorization((allow) => [
      allow.publicApiKey().to(['create', 'read', 'update']),
    ]),

  VendorSettlement: a
    .model({
      orderOrBookingId: a.string().required(),
      referenceNumber: a.string(),
      vendorStoreId: a.string(),
      vendorName: a.string(),
      grossAmount: a.float().required(),
      commissionPercent: a.float().default(10),
      commissionAmount: a.float().required(),
      payoutAmount: a.float().required(),
      status: a.string().default('PENDING'), // PENDING | PAID
      payoutRef: a.string(),
      periodLabel: a.string(),
    })
    .authorization((allow) => [
      allow.publicApiKey().to(['create', 'read', 'update', 'delete']),
    ]),

  Product: a
    .model({
      name: a.string().required(),
      searchAliases: a.string(),
      brand: a.string(),
      description: a.string(),
      categoryId: a.string().required(),
      storeId: a.string(),
      vertical: a.ref('VerticalType'),
      imageUrl: a.string(),
      galleryJson: a.string(),
      unit: a.string().required(),
      mrp: a.float().required(),
      sellingPrice: a.float().required(),
      discountPercent: a.integer().default(0),
      stockQty: a.integer().required().default(0),
      lowStockThreshold: a.integer().default(10),
      isActive: a.boolean().default(true),
      isPromoted: a.boolean().default(false),
      tags: a.string(),
    })
    .authorization((allow) => [allow.publicApiKey().to(['read', 'create', 'update', 'delete'])]),

  ServiceListing: a
    .model({
      vertical: a.ref('VerticalType').required(),
      title: a.string().required(),
      subtitle: a.string(),
      price: a.float(),
      priceUnit: a.string(),
      imageUrl: a.string(),
      address: a.string(),
      pincode: a.string(),
      metadataJson: a.string(),
      isPromoted: a.boolean().default(false),
      isActive: a.boolean().default(true),
    })
    .authorization((allow) => [allow.publicApiKey().to(['read', 'create', 'update', 'delete'])]),

  UserProfile: a
    .model({
      sub: a.string().required(),
      name: a.string(),
      phone: a.string(),
      email: a.string(),
      role: a.string().default('CUSTOMER'),
      eazyPassActive: a.boolean().default(false),
      eazyPassExpiry: a.string(),
      coinBalance: a.integer().default(0),
      referralCode: a.string(),
      language: a.string().default('en'),
    })
    .authorization((allow) => [allow.publicApiKey().to(['read', 'create', 'update'])]),

  WalletTransaction: a
    .model({
      userSub: a.string().required(),
      amount: a.float().required(),
      type: a.string().required(),
      referenceId: a.string(),
      note: a.string(),
      status: a.string().default('SUCCESS'),
    })
    .authorization((allow) => [allow.publicApiKey().to(['read', 'create', 'update'])]),

  AdCampaign: a
    .model({
      title: a.string().required(),
      advertiserName: a.string().required(),
      phone: a.string(),
      placement: a.string().required(),
      imageUrl: a.string(),
      targetPincode: a.string(),
      budget: a.float().default(500),
      spent: a.float().default(0),
      status: a.string().default('ACTIVE'),
    })
    .authorization((allow) => [allow.publicApiKey().to(['read', 'create', 'update', 'delete'])]),

  Banner: a
    .model({
      title: a.string().required(),
      subtitle: a.string(),
      tag: a.string(),
      imageUrl: a.string().required(),
      targetCategory: a.string(),
      targetVertical: a.ref('VerticalType'),
      isActive: a.boolean().default(true),
      sortOrder: a.integer().default(0),
    })
    .authorization((allow) => [allow.publicApiKey().to(['read', 'create', 'update', 'delete'])]),

  Coupon: a
    .model({
      code: a.string().required(),
      description: a.string(),
      discountPercent: a.integer().required(),
      maxDiscount: a.float().required(),
      minOrderValue: a.float().required(),
      isEazyPassOnly: a.boolean().default(false),
      isActive: a.boolean().default(true),
    })
    .authorization((allow) => [allow.publicApiKey().to(['read', 'create', 'update', 'delete'])]),

  DeliveryZone: a
    .model({
      pincode: a.string().required(),
      areaName: a.string().required(),
      etaMinutes: a.integer().default(15),
      deliveryFee: a.float().default(25),
      freeDeliveryAbove: a.float().default(299),
      surgeMultiplier: a.float().default(1.0),
      isActive: a.boolean().default(true),
    })
    .authorization((allow) => [allow.publicApiKey().to(['read', 'create', 'update', 'delete'])]),

  UserAddress: a
    .model({
      label: a.string().required(),
      fullAddress: a.string().required(),
      pincode: a.string().required(),
      latitude: a.float(),
      longitude: a.float(),
      isDefault: a.boolean().default(false),
    })
    .authorization((allow) => [allow.publicApiKey().to(['create', 'read', 'update', 'delete'])]),

  WishlistItem: a
    .model({
      productId: a.string().required(),
      name: a.string().required(),
      brand: a.string(),
      unit: a.string().required(),
      imageUrl: a.string(),
      mrp: a.float().required(),
      sellingPrice: a.float().required(),
      stockQty: a.integer().default(0),
    })
    .authorization((allow) => [allow.publicApiKey().to(['create', 'read', 'update', 'delete'])]),

  Review: a
    .model({
      productId: a.string().required(),
      customerName: a.string().required(),
      rating: a.integer().required(),
      comment: a.string(),
      verifiedPurchase: a.boolean().default(false),
    })
    .authorization((allow) => [allow.publicApiKey().to(['create', 'read', 'update', 'delete'])]),

  PaymentEvent: a
    .model({
      orderId: a.string().required(),
      orderNumber: a.string(),
      gateway: a.string().default('RAZORPAY'),
      razorpayOrderId: a.string(),
      razorpayPaymentId: a.string(),
      razorpaySignature: a.string(),
      amount: a.float().required(),
      status: a.string().required(),
      rawPayload: a.string(),
    })
    .authorization((allow) => [allow.publicApiKey().to(['read', 'create', 'update'])]),

  Order: a
    .model({
      orderNumber: a.string().required(),
      vertical: a.ref('VerticalType'),
      storeId: a.string(),
      customerName: a.string().required(),
      phoneNumber: a.string().required(),
      deliveryAddress: a.string().required(),
      pincode: a.string(),
      itemsJson: a.string().required(),
      subtotal: a.float().required(),
      discountAmount: a.float().default(0),
      coinsRedeemed: a.integer().default(0),
      deliveryFee: a.float().default(0),
      handlingFee: a.float().default(0),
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
      etaMinutes: a.integer(),
      scheduledSlot: a.string(),
    })
    .authorization((allow) => [allow.publicApiKey().to(['create', 'read', 'update'])]),

  processOrder: a
    .mutation()
    .arguments({
      orderId: a.string().required(),
      itemsJson: a.string().required(),
      grandTotal: a.float().required(),
      phoneNumber: a.string(),
    })
    .returns(a.string())
    .authorization((allow) => [allow.publicApiKey()])
    .handler(a.handler.function(processOrder)),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
    apiKeyAuthorizationMode: { expiresInDays: 30 },
  },
});