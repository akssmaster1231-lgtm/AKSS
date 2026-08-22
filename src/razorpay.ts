import { supabase, isSupabaseConfigured, supabaseUrl, supabaseAnonKey } from '@/supabase-client';

interface RazorpayOrderResponse {
  success: boolean;
  order_id: string;
  amount: number;
  currency: string;
  key_id: string;
  error?: string;
}

interface VerifyResponse {
  success: boolean;
  verified: boolean;
  error?: string;
}

interface RazorpayOptions {
  amount?: number;
  name: string;
  description: string;
  prefill: {
    name: string;
    contact: string;
  };
}

export async function initiateRazorpayPayment(
  amountInRupees: number,
  options: RazorpayOptions
): Promise<{ success: boolean; error?: string }> {
  const amountInPaise = Math.round(amountInRupees * 100);

  if (!isSupabaseConfigured) {
    // If Supabase backend is not configured, simulate successful mock checkout
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true });
      }, 1000);
    });
  }

  try {
    // Step 1: Create Razorpay order via edge function
    const createUrl = `${supabaseUrl}/functions/v1/razorpay-create-order`;
    const createResp = await fetch(createUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amount: amountInPaise }),
    });

    if (!createResp.ok) {
      const errData = await createResp.json().catch(() => ({}));
      return { success: false, error: errData.error || 'Failed to create payment order.' };
    }

    const orderData: RazorpayOrderResponse = await createResp.json();
    if (!orderData.success) {
      return { success: false, error: orderData.error || 'Failed to create payment order.' };
    }

    // Step 2: Open Razorpay checkout
    return new Promise((resolve) => {
      const RazorpayConstructor = (window as unknown as { Razorpay?: new (config: Record<string, unknown>) => { open: () => void } }).Razorpay;
      if (!RazorpayConstructor) {
        resolve({ success: false, error: 'Razorpay SDK is not loaded.' });
        return;
      }

      const rzp = new RazorpayConstructor({
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: options.name,
        description: options.description,
        order_id: orderData.order_id,
        prefill: options.prefill,
        theme: { color: '#2874f0' },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            // Step 3: Verify payment via edge function
            const verifyUrl = `${supabaseUrl}/functions/v1/razorpay-verify-payment`;
            const verifyResp = await fetch(verifyUrl, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${supabaseAnonKey}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            if (!verifyResp.ok) {
              const errData = await verifyResp.json().catch(() => ({}));
              resolve({ success: false, error: errData.error || 'Payment verification failed.' });
              return;
            }

            const verifyData: VerifyResponse = await verifyResp.json();
            if (verifyData.verified) {
              resolve({ success: true });
            } else {
              resolve({ success: false, error: verifyData.error || 'Payment verification failed.' });
            }
          } catch {
            resolve({ success: false, error: 'Payment verification network error.' });
          }
        },
        modal: {
          ondismiss: () => {
            resolve({ success: false, error: 'Payment cancelled.' });
          },
        },
      });

      rzp.open();
    });
  } catch {
    return { success: false, error: 'Payment gateway communication error.' };
  }
}

export { supabase };

