import Stripe from 'stripe';

export function createStripeClient(env = process.env, transport = fetch) {
  const secret = env.STRIPE_SECRET_KEY;
  if (!secret) throw new Error('Missing Stripe API credential');
  const apiVersion = '2025-04-30.basil';
  const { STRIPE_TWIN_URL, STRIPE_TWIN_HOST, STRIPE_TWIN_PREFIX } = env;
  if (!STRIPE_TWIN_URL && !STRIPE_TWIN_HOST && !STRIPE_TWIN_PREFIX) {
    return new Stripe(secret, { apiVersion });
  }

  const base = new URL(STRIPE_TWIN_URL!);
  if (base.origin !== 'https://fetchsandbox.com' || base.host !== STRIPE_TWIN_HOST ||
      base.pathname !== STRIPE_TWIN_PREFIX || !/^\/(?:s|sandbox)\/[\w-]+\/?$/.test(base.pathname) ||
      base.username || base.password || base.search || base.hash) {
    throw new Error('Invalid FetchSandbox Stripe twin URL or routing environment');
  }

  // The SDK supports a different host but does not expose a URL path prefix.
  // Keep the SDK's serializer, auth and signature handling and prefix its transport path.
  return new Stripe(secret, {
    apiVersion,
    host: base.hostname,
    protocol: 'https',
    httpClient: Stripe.createFetchHttpClient((input, init) => {
      const target = new URL(String(input));
      if (target.origin !== base.origin) throw new Error('Stripe twin origin changed');
      target.pathname = base.pathname.replace(/\/$/, '') + target.pathname;
      return transport(target, { ...init, redirect: 'error' });
    }),
  });
}
