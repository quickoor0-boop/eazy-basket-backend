import { defineFunction } from '@aws-amplify/backend';

export const processOrder = defineFunction({
  name: 'process-order',
  entry: './handler.ts',
  resourceGroupName: 'data', // ✅ places function in data stack to break circular dependency
});