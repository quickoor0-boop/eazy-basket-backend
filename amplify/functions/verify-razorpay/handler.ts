import crypto from 'crypto';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb';

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

export const handler = async (event: any) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET || 'eazy_dev_secret';
  const headers = event.headers || {};
  const signature =
    headers['x-razorpay-signature'] ||
    headers['X-Razorpay-Signature'] ||
    event.arguments?.signature ||
    '';

  const rawBody =
    typeof event.body === 'string'
      ? event.body
      : JSON.stringify(event.body || event.arguments || {});

  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

  if (!signature || expected !== signature) {
    return { statusCode: 400, body: JSON.stringify({ ok: false, error: 'Invalid signature' }) };
  }

  let payload: any = {};
  try {
    payload = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
  } catch {}

  const paymentEntity = payload?.payload?.payment?.entity || payload;
  const orderId = paymentEntity?.notes?.orderId || event.arguments?.orderId;
  const paymentId = paymentEntity?.id || event.arguments?.paymentId;
  const razorpayOrderId = paymentEntity?.order_id || event.arguments?.razorpayOrderId;

  if (orderId && process.env.ORDER_TABLE_NAME) {
    await ddb.send(
      new UpdateCommand({
        TableName: process.env.ORDER_TABLE_NAME,
        Key: { id: orderId },
        UpdateExpression: 'SET #s = :s, paymentStatus = :ps',
        ExpressionAttributeNames: { '#s': 'status' },
        ExpressionAttributeValues: {
          ':s': 'PAYMENT_CONFIRMED',
          ':ps': 'PAID',
        },
      })
    );
  }

  if (process.env.PAYMENT_EVENT_TABLE_NAME) {
    await ddb.send(
      new UpdateCommand({
        TableName: process.env.PAYMENT_EVENT_TABLE_NAME,
        Key: { id: paymentId || razorpayOrderId || 'unknown' },
        UpdateExpression: 'SET #s = :s, razorpayPaymentId = :pid',
        ExpressionAttributeNames: { '#s': 'status' },
        ExpressionAttributeValues: {
          ':s': 'SIGNATURE_VERIFIED',
          ':pid': paymentId || '',
        },
      })
    ).catch(() => {});
  }

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ok: true, verified: true, orderId, paymentId }),
  };
};