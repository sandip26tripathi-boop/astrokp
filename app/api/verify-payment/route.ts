import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { KP_PRODUCTS, KPProductType } from '@/lib/monetization';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const productType: KPProductType =
      body.productType === 'kp_pdf_report' ? 'kp_pdf_report' : 'credits_3';
    const gateway: string = String(body.gateway || 'razorpay');
    const isSandbox = Boolean(body.isSandbox);
    const orderId = String(body.orderId || '');
    const paymentId = String(body.paymentId || '');
    const signature = String(body.signature || '');
    const sessionId = String(body.sessionId || '');

    const product = KP_PRODUCTS[productType];
    let verified = false;

    if (gateway === 'razorpay') {
      const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
      if (keySecret) {
        const expectedSig = crypto
          .createHmac('sha256', keySecret)
          .update(`${orderId}|${paymentId}`)
          .digest('hex');

        const sigBuf = Buffer.from(signature, 'utf8');
        const expBuf = Buffer.from(expectedSig, 'utf8');
        if (sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf)) {
          verified = true;
        } else {
          return NextResponse.json(
            { success: false, verified: false, error: 'Invalid Razorpay signature.' },
            { status: 400 }
          );
        }
      } else if (isSandbox && orderId.startsWith('order_sandbox_')) {
        verified = true;
      }
    } else if (gateway === 'stripe') {
      const stripeKey = process.env.STRIPE_SECRET_KEY || '';
      if (stripeKey && sessionId) {
        const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
          headers: { Authorization: `Bearer ${stripeKey}` },
        });
        const data = await res.json();
        verified = data?.payment_status === 'paid';
      } else if (isSandbox && orderId.startsWith('stripe_sandbox_')) {
        verified = true;
      }
    } else if (gateway === 'paypal') {
      const ppClientId = process.env.PAYPAL_CLIENT_ID || '';
      const ppSecret = process.env.PAYPAL_CLIENT_SECRET || '';
      const ppBase =
        process.env.PAYPAL_MODE === 'live'
          ? 'https://api-m.paypal.com'
          : 'https://api-m.sandbox.paypal.com';

      if (ppClientId && ppSecret && orderId) {
        const tokenRes = await fetch(`${ppBase}/v1/oauth2/token`, {
          method: 'POST',
          headers: {
            Authorization: `Basic ${Buffer.from(`${ppClientId}:${ppSecret}`).toString('base64')}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: 'grant_type=client_credentials',
        });
        const tokenData = await tokenRes.json();
        const capRes = await fetch(`${ppBase}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${tokenData.access_token}`,
            'Content-Type': 'application/json',
          },
        });
        const capData = await capRes.json();
        verified = capData?.status === 'COMPLETED';
      } else if (isSandbox && orderId.startsWith('pp_sandbox_')) {
        verified = true;
      }
    }

    if (!verified) {
      return NextResponse.json(
        { success: false, verified: false, error: 'Payment could not be verified.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      verified: true,
      gateway,
      productType,
      creditsAdded: product.creditsAdded,
      shouldGeneratePdf: productType === 'kp_pdf_report',
      paymentRef: paymentId || sessionId || orderId,
    });
  } catch (error: any) {
    console.error('Error in /api/verify-payment:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Payment verification failed.' },
      { status: 500 }
    );
  }
}
