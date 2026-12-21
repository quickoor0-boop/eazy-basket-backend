import { defineBackend } from '@aws-amplify/backend';
import { auth } from './auth/resource';
import { data } from './data/resource';
import { preSignUp } from './functions/pre-sign-up/resource';
import { processOrder } from './functions/process-order/resource';
import { verifyRazorpay } from './functions/verify-razorpay/resource';

const backend = defineBackend({
  auth,
  data,
  preSignUp,
  processOrder,
  verifyRazorpay,
});

// Enable Cognito USER_PASSWORD_AUTH flow
backend.auth.resources.cfnResources.cfnUserPoolClient.explicitAuthFlows = [
  'ALLOW_USER_PASSWORD_AUTH',
  'ALLOW_USER_SRP_AUTH',
  'ALLOW_USER_AUTH',
  'ALLOW_REFRESH_TOKEN_AUTH',
];

// Table grants for atomic stock deduction
const orderTable = backend.data.resources.tables['Order'];
const productTable = backend.data.resources.tables['Product'];

orderTable.grantReadWriteData(backend.processOrder.resources.lambda);
productTable.grantReadWriteData(backend.processOrder.resources.lambda);

backend.processOrder.addEnvironment('ORDER_TABLE_NAME', orderTable.tableName);
backend.processOrder.addEnvironment('PRODUCT_TABLE_NAME', productTable.tableName);

// Table grants + env for Razorpay webhook verifier
orderTable.grantReadWriteData(backend.verifyRazorpay.resources.lambda);
backend.verifyRazorpay.addEnvironment('ORDER_TABLE_NAME', orderTable.tableName);
backend.verifyRazorpay.addEnvironment(
  'RAZORPAY_WEBHOOK_SECRET',
  process.env.RAZORPAY_WEBHOOK_SECRET || 'eazy_dev_secret'
);