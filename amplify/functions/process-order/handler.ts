import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb';

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

export const handler = async (event: any) => {
  const payload = event.arguments || event;
  const { orderId, itemsJson, grandTotal } = payload;

  const orderTable = process.env.ORDER_TABLE_NAME!;
  const productTable = process.env.PRODUCT_TABLE_NAME!;

  if (!orderId || !itemsJson) {
    throw new Error('orderId and itemsJson are required');
  }

  const items = JSON.parse(itemsJson || '[]');
  const updated: { id: string; qty: number }[] = [];

  try {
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
    return `OK|COINS:${coins}`;
  } catch (err: any) {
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
    throw new Error(err?.message || 'Atomic stock deduction failed');
  }
};