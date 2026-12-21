import { defineBackend } from '@aws-amplify/backend';
import { auth } from './auth/resource';
import { data } from './data/resource';
import { preSignUp } from './functions/pre-sign-up/resource';
import { processOrder } from './functions/process-order/resource';
import { FunctionUrlAuthType } from 'aws-cdk-lib/aws-lambda';

const backend = defineBackend({
  auth,
  data,
  preSignUp,
  processOrder,
});

// Grant processOrder access to Order and Product tables
const orderTable = backend.data.resources.tables['Order'];
const productTable = backend.data.resources.tables['Product'];

orderTable.grantReadWriteData(backend.processOrder.resources.lambda);
productTable.grantReadWriteData(backend.processOrder.resources.lambda);

backend.processOrder.addEnvironment('ORDER_TABLE_NAME', orderTable.tableName);
backend.processOrder.addEnvironment('PRODUCT_TABLE_NAME', productTable.tableName);

// Minify the data stack template (Amplify Gen 2 1 MB workaround)
(backend.data.stack as any)._suppressTemplateIndentation = true;

// Standalone HTTPS endpoint for processOrder
const fnUrl = backend.processOrder.resources.lambda.addFunctionUrl({
  authType: FunctionUrlAuthType.NONE,
});

backend.addOutput({
  custom: {
    processOrderUrl: fnUrl.url,
  },
});