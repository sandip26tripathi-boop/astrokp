import { NextRequest, NextResponse } from 'next/server';
import { KP_PRODUCTS, KPProductType, CurrencyCode, PaymentGateway } from '@/lib/monetization';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const productType: KPProductType =
      body.productType === 'kp_pdf_report' ? 'kp_pdf_report' : 'credits_3';
    const currency: CurrencyCode = body.currency === 'USD' ? 'USD' : 'INR';
    const requestedGateway: PaymentGateway =
      body.gateway === 'paypal'
        ? 'paypal'
        : body.gateway === 'stripe'
        ? 'stripe'
        : currency === 'INR'
        ? 'razorpay'
        : 'stripe';

    const product = KP_PRODUCTS[productType];
    const amount = currency === 'INR' ? product.priceInr : product.priceUsd;
    const origin = req.headers.get('origin') || 'https://www.vedicwisdom.world';

    // 1. INR -> Razorpay (supports both rzp_test_* and rzp_live_*)
    if (currency === 'INR' || requestedGateway === 'razorpay') {
      const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
      const keySecret = process.env.RAZORPAY_KEY_SECRET || '';

      if (keyId && keySecret) {
        const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: product.priceInr * 100, // paise
            currency: 'INR',
            receipt: `vw_${productType}_${Date.now()}`,
            notes: {
              productType,
              uid: String(body.uid || ''),
              whatsapp: String(body.whatsapp || ''),
            },
          }),
        });

        const rzpData = await rzpRes.json();
        if (!rzpRes.ok || !rzpData.id) {
          throw new Error(rzpData?.error?.description || 'Razorpay order creation failed.');
        }

        return NextResponse.json({
          success: true,
          mode: keyId.startsWith('rzp_live_') ? 'live' : 'test',
          gateway: 'razorpay',
          orderId: rzpData.id,
          amount: product.priceInr,
          amountSubunits: rzpData.amount,
          currency: 'INR',
          keyId,
          productType,
        });
      }

      // Graceful sandbox fallback when Razorpay keys are not yet in .env.local
      return NextResponse.json({
        success: true,
        mode: 'sandbox',
        gateway: 'razorpay',
        orderId: `order_sandbox_${Date.now()}`,
        amount: product.priceInr,
        amountSubunits: product.priceInr * 100,
        currency: 'INR',
        keyId: 'rzp_test_sandbox',
        productType,
      });
    }

    // 2. USD -> PayPal Orders v2
    if (requestedGateway === 'paypal') {
      const ppClientId = process.env.PAYPAL_CLIENT_ID || '';
      const ppSecret = process.env.PAYPAL_CLIENT_SECRET || '';
      const ppBase =
        process.env.PAYPAL_MODE === 'live'
          ? 'https://api-m.paypal.com'
          : 'https://api-m.sandbox.paypal.com';

      if (ppClientId && ppSecret) {
        const tokenRes = await fetch(`${ppBase}/v1/oauth2/token`, {
          method: 'POST',
          headers: {
            Authorization: `Basic ${Buffer.from(`${ppClientId}:${ppSecret}`).toString('base64')}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: 'grant_type=client_credentials',
        });
        const tokenData = await tokenRes.json();
        if (!tokenRes.ok || !tokenData.access_token) {
          throw new Error('PayPal authentication failed.');
        }

        const orderRes = await fetch(`${ppBase}/v2/checkout/orders`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${tokenData.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            intent: 'CAPTURE',
            purchase_units: [
              {
                reference_id: `${productType}_${Date.now()}`,
                description: product.titleEn,
                amount: {
                  currency_code: 'USD',
                  value: product.priceUsd.toFixed(2),
                },
              },
            ],
            application_context: {
              return_url: `${origin}/kp-insights?payment=success&gateway=paypal&product=${productType}`,
              cancel_url: `${origin}/kp-insights?payment=cancelled`,
            },
          }),
        });
        const orderData = await orderRes.json();
        const approvalLink = (orderData.links || []).find((l: any) => l.rel === 'approve')?.href;

        return NextResponse.json({
          success: true,
          mode: process.env.PAYPAL_MODE === 'live' ? 'live' : 'test',
          gateway: 'paypal',
          orderId: orderData.id,
          approvalUrl: approvalLink || null,
          amount: product.priceUsd,
          currency: 'USD',
          productType,
        });
      }

      return NextResponse.json({
        success: true,
        mode: 'sandbox',
        gateway: 'paypal',
        orderId: `pp_sandbox_${Date.now()}`,
        amount: product.priceUsd,
        currency: 'USD',
        productType,
      });
    }

    // 3. USD -> Stripe Checkout Session
    const stripeKey = process.env.STRIPE_SECRET_KEY || '';
    if (stripeKey) {
      const formBody = new URLSearchParams({
        mode: 'payment',
        'line_items[0][price_data][currency]': 'usd',
        'line_items[0][price_data][product_data][name]': product.titleEn,
        'line_items[0][price_data][unit_amount]': String(product.priceUsd * 100),
        'line_items[0][quantity]': '1',
        success_url: `${origin}/kp-insights?payment=success&gateway=stripe&session_id={CHECKOUT_SESSION_ID}&product=${productType}`,
        cancel_url: `${origin}/kp-insights?payment=cancelled`,
        'metadata[productType]': productType,
        'metadata[uid]': String(body.uid || ''),
      });

      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formBody.toString(),
      });
      const stripeData = await stripeRes.json();
      if (!stripeRes.ok || !stripeData.id) {
        throw new Error(stripeData?.error?.message || 'Stripe checkout session failed.');
      }

      return NextResponse.json({
        success: true,
        mode: stripeKey.startsWith('sk_live_') ? 'live' : 'test',
        gateway: 'stripe',
        orderId: stripeData.id,
        checkoutUrl: stripeData.url,
        amount: product.priceUsd,
        currency: 'USD',
        productType,
      });
    }

    return NextResponse.json({
      success: true,
      mode: 'sandbox',
      gateway: 'stripe',
      orderId: `stripe_sandbox_${Date.now()}`,
      amount: product.priceUsd,
      currency: 'USD',
      productType,
    });
  } catch (error: any) {
    console.error('Error in /api/create-order:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Could not create payment order.' },
      { status: 500 }
    );
  }
}
