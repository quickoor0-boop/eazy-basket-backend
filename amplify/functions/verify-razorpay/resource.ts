import { defineFunction } from '@aws-amplify/backend';

export const verifyRazorpay = defineFunction({
  name: 'verify-razorpay',
  entry: './handler.ts',
  resourceGroupName: 'data',
});