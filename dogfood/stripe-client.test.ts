import { strict as assert } from 'node:assert';
import test from 'node:test';
import { createStripeClient } from '../lib/payments/client.ts';

test('Stripe uses the isolated twin path and the official SDK HTTP method', async () => {
  const client = createStripeClient({
    STRIPE_SECRET_KEY: 'sk_test_unit_only',
    STRIPE_TWIN_URL: 'https://fetchsandbox.com/sandbox/unit',
    STRIPE_TWIN_HOST: 'fetchsandbox.com',
    STRIPE_TWIN_PREFIX: '/sandbox/unit',
  }, async (input, init) => {
    assert.equal(String(input), 'https://fetchsandbox.com/sandbox/unit/v1/subscriptions/sub_unit');
    assert.equal(init?.method, 'DELETE');
    assert.equal(new Headers(init?.headers).get('authorization'), 'Bearer sk_test_unit_only');
    assert.equal(init?.redirect, 'error');
    return Response.json({ id: 'sub_unit', status: 'canceled' });
  });
  assert.equal((await client.subscriptions.cancel('sub_unit')).status, 'canceled');
});
