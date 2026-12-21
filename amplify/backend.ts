import { defineBackend } from '@aws-amplify/backend';
import { auth } from './auth/resource';
import { data } from './data/resource';
import { preSignUp } from './functions/pre-sign-up/resource';
import { processOrder } from './functions/process-order/resource';

const backend = defineBackend({
  auth,
  data,
  preSignUp,
  processOrder,
});

// ✅ Enable USER_PASSWORD_AUTH flow on the Cognito App Client
backend.auth.resources.cfnResources.cfnUserPoolClient.explicitAuthFlows = [
  'ALLOW_USER_PASSWORD_AUTH',
  'ALLOW_USER_SRP_AUTH',
  'ALLOW_USER_AUTH',
  'ALLOW_REFRESH_TOKEN_AUTH',
];

const orderTable = backend.data.resources.tables['Order'];
const productTable = backend.data.resources.tables['Product'];

orderTable.grantReadWriteData(backend.processOrder.resources.lambda);
productTable.grantReadWriteData(backend.processOrder.resources.lambda);

backend.processOrder.addEnvironment('ORDER_TABLE_NAME', orderTable.tableName);
backend.processOrder.addEnvironment('PRODUCT_TABLE_NAME', productTable.tableName);