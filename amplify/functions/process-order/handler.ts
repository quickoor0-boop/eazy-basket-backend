import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb';

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

export const handler = async (event: any) => {
  // Function URL sends JSON in event.body
  let payload = event;
  if (event.body) {
    try {
      payload = JSON.parse(event.body);
    } catch {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ok: false, error: 'Invalid JSON body' }),
      };
    }
  }

  const { orderId, itemsJson, grandTotal } = payload;
  const orderTable = process.env.ORDER_TABLE_NAME!;
  const productTable = process.env.PRODUCT_TABLE_NAME!;

  if (!orderId || !itemsJson) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: false, error: 'orderId and itemsJson are required' }),
    };
  }

  const items = JSON.parse(itemsJson || '[]');
  const updated: { id: string; qty: number }[] = [];

  try {
    // Atomic stock deduction
    for (const it of items) {
      const productId = it.productId;
      const qty = Number(it.quantity || 1);
      if (!productId) continue;

      await ddb.send(
        new UpdateCommand({
          TableName: productTable,
          Key: { id: productId },
          UpdateExpression: 'SET stockQty = stockQty - :qty',
          ConditionExpression: 'attribute_exists(id) AND stockQty >= :qty',
          ExpressionAttributeValues: { ':qty': qty },
        })
      );
      updated.push({ id: productId, qty });
    }

    // Mark order confirmed
    await ddb.send(
      new UpdateCommand({
        TableName: orderTable,
        Key: { id: orderId },
        UpdateExpression: 'SET #s = :s, paymentStatus = :ps',
        ExpressionAttributeNames: { '#s': 'status' },
        ExpressionAttributeValues: {
          ':s': 'PAYMENT_CONFIRMED',
          ':ps': 'PAID',
        },
      })
    );

    const coins = Math.round(Number(grandTotal || 0) * 0.02);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ ok: true, coinsEarned: coins }),
    };
  } catch (err: any) {
    // Rollback any stock already deducted
    for (const u of updated) {
      try {
        await ddb.send(
          new UpdateCommand({
            TableName: productTable,
            Key: { id: u.id },
            UpdateExpression: 'SET stockQty = stockQty + :qty',
            ExpressionAttributeValues: { ':qty': u.qty },
          })
        );
      } catch {}
    }

    return {
      statusCode: 409,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        ok: false,
        error: err?.message || 'Atomic stock deduction failed',
      }),
    };
  }
};