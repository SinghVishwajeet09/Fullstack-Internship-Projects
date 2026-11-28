import Stripe from 'stripe';
import { config } from '../config';

export class PaymentService {
  private stripe: Stripe | null = null;

  constructor() {
    if (!config.stripeDemoMode && config.stripeSecretKey && !config.stripeSecretKey.includes('mock')) {
      this.stripe = new Stripe(config.stripeSecretKey, {
        apiVersion: '2024-11-20.acacia' as any,
      });
    }
  }

  /**
   * Creates an INR payment intent or simulated UPI / Card checkout session
   */
  public async createPaymentIntent(amount: number, currency: string = 'inr', metadata: Record<string, string> = {}) {
    if (config.stripeDemoMode || !this.stripe) {
      // Functional test-mode simulation for Indian UPI / Card transactions
      const mockPaymentIntentId = `pi_in_test_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      const clientSecret = `${mockPaymentIntentId}_secret_${Math.random().toString(36).substring(2, 9)}`;
      return {
        id: mockPaymentIntentId,
        clientSecret,
        amount,
        currency: 'inr',
        isSimulated: true,
      };
    }

    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // convert rupees to paise
      currency: 'inr',
      metadata,
    });

    return {
      id: paymentIntent.id,
      clientSecret: paymentIntent.client_secret,
      amount,
      currency: 'inr',
      isSimulated: false,
    };
  }
}

export const paymentService = new PaymentService();
