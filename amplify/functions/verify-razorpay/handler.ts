import crypto from 'crypto';

export const handler = async (event: any) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET || 'eazy_dev_secret';
  const headers = event.headers || {};
  const signature = headers['x-razorpay-signature'] || headers['X-Razorpay-Signature'] || '';
  const body = typeof event.body === 'string' ? event.body : JSON.stringify(event.body || event);

  const expected = crypto.createHmac('sha256', secret).update(body).digest('hex');
  if (!signature || expected !== signature) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Invalid Razorpay signature' }),
    };
  }

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ verified: true, message: 'Webhook signature verified' }),
  };
};