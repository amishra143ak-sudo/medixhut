import { PaymentMethod } from '../types';

export interface PaymentInitiationRequest {
  orderId: string;
  orderNumber: string;
  amount: number;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  method: PaymentMethod;
  upiVpa?: string;
}

export interface PaymentResponse {
  success: boolean;
  transactionId: string;
  paymentId: string;
  gateway: 'LOCALKART_MOCK_GATEWAY' | 'RAZORPAY_ADAPTER';
  method: PaymentMethod;
  amount: number;
  message: string;
  timestamp: string;
  mockGatewayDetails?: {
    upiRefNumber?: string;
    cardLast4?: string;
    authCode?: string;
  };
}

/**
 * Payment Service Abstraction:
 * Simulates real Indian payment gateway processes (Razorpay/PayU/PhonePe)
 * with instant mock verification, network delay emulation, and error resilience.
 */
class PaymentService {
  async processPayment(
    req: PaymentInitiationRequest
  ): Promise<PaymentResponse> {
    // Emulate standard gateway processing delay (400ms - 800ms)
    await new Promise((resolve) => setTimeout(resolve, 600));

    const timestamp = new Date().toISOString();
    const txnId = 'TXN_' + Math.random().toString(36).substring(2, 10).toUpperCase();
    const paymentId = 'pay_' + Math.random().toString(36).substring(2, 12);

    if (req.method === 'UPI') {
      return {
        success: true,
        transactionId: txnId,
        paymentId: paymentId,
        gateway: 'LOCALKART_MOCK_GATEWAY',
        method: 'UPI',
        amount: req.amount,
        message: 'UPI payment verified successfully via NPCI switch.',
        timestamp,
        mockGatewayDetails: {
          upiRefNumber: 'UPI' + Math.floor(100000000000 + Math.random() * 900000000000),
        },
      };
    }

    if (req.method === 'CARD') {
      return {
        success: true,
        transactionId: txnId,
        paymentId: paymentId,
        gateway: 'LOCALKART_MOCK_GATEWAY',
        method: 'CARD',
        amount: req.amount,
        message: 'Card authorized with 3D Secure OTP.',
        timestamp,
        mockGatewayDetails: {
          cardLast4: '4242',
          authCode: 'AUTH_' + Math.floor(100000 + Math.random() * 900000),
        },
      };
    }

    // Cash on Delivery
    return {
      success: true,
      transactionId: txnId,
      paymentId: paymentId,
      gateway: 'LOCALKART_MOCK_GATEWAY',
      method: 'COD',
      amount: req.amount,
      message: 'Cash on delivery order confirmed. Partner will collect cash upon handover.',
      timestamp,
    };
  }

  generateMockUpiQrData(amount: number, orderNumber: string): string {
    return `upi://pay?pa=localkart.merchant@icici&pn=LocalKart%20Marketplace&am=${amount}&tr=${orderNumber}&cu=INR&tn=Order%20Payment%20${orderNumber}`;
  }
}

export const paymentService = new PaymentService();
