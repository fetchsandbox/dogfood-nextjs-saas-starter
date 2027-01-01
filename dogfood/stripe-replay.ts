import assert from 'node:assert/strict';
import postgres from 'postgres';
import { createStripeClient } from '../lib/payments/client.ts';

const stripe = createStripeClient();
const db = postgres(process.env.POSTGRES_URL!, { max: 1 });
try {
  const customer = await stripe.customers.create({ name: 'CI Dogfood' });
  const product = await stripe.products.create({ name: 'CI Dogfood Plan' });
  const price = await stripe.prices.create({
    product: product.id, currency: 'usd', unit_amount: 1000, recurring: { interval: 'month' },
  });
  const sub = await stripe.subscriptions.create({
    customer: customer.id, items: [{ price: price.id }], trial_period_days: 3,
  });

  await db`INSERT INTO teams (name, stripe_customer_id, stripe_subscription_id, subscription_status)
    VALUES ('CI Dogfood', ${customer.id}, ${sub.id}, 'trialing')`;
  const canceled = await stripe.subscriptions.cancel(sub.id);
  assert.equal(canceled.id, sub.id);
  assert.equal(canceled.status, 'canceled');
  console.log('Stripe SDK created and canceled the same synthetic subscription');
} finally {
  await db.end();
}
