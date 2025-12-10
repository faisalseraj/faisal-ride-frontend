import { call } from '.';

export interface VerifySessionResponse {
  subscription: {
    id: string;
    status: string;
    tierName: string;
    price: number;
    billingInterval: 'day' | 'week' | 'month' | 'year';
    startDate: string;
    endDate: string;
    currentPeriodStart: string;
    currentPeriodEnd: string;
  };
  session: {
    id: string;
    paymentStatus: string;
    customerEmail: string;
  };
}

export interface CheckoutSessionResponse {
  checkoutUrl: string;
}

export interface PortalSessionResponse {
  portalUrl: string;
}

export const verifyCheckoutSession = async (sessionId: string) => {
  return call<{ data: VerifySessionResponse }>({
    method: 'GET',
    path: `v1/stripe/verify-session`,
    query: { sessionId },
  });
};

export const createCheckoutSession = async (tierId: string, termsAccepted: boolean) => {
  return call<{ data: CheckoutSessionResponse }>({
    method: 'POST',
    path: `v1/stripe/create-checkout-session/${tierId}`,
    data: { termsAccepted },
  });
};

export const createCustomerPortalSession = async () => {
  return call<{ data: PortalSessionResponse }>({
    method: 'POST',
    path: `v1/stripe/create-portal-session`,
  });
};

export interface PaymentMethod {
  id: string;
  type: string;
  card: {
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
  };
  isDefault: boolean;
}

export interface PaymentMethodsResponse {
  paymentMethods: PaymentMethod[];
}

export interface SetupIntentResponse {
  clientSecret: string;
  id: string;
}

export const getPaymentMethods = async () => {
  return call<{ data: PaymentMethodsResponse }>({
    method: 'GET',
    path: `v1/stripe/payment-methods`,
  });
};

export const createSetupIntent = async () => {
  return call<{ data: SetupIntentResponse }>({
    method: 'POST',
    path: `v1/stripe/setup-intent`,
  });
};

export const setDefaultPaymentMethod = async (paymentMethodId: string) => {
  return call<{ message: string }>({
    method: 'PUT',
    path: `v1/stripe/set-default-payment-method`,
    data: { paymentMethodId } as any,
  });
};

export const deletePaymentMethod = async (paymentMethodId: string) => {
  return call<{ message: string }>({
    method: 'DELETE',
    path: `v1/stripe/payment-methods/${paymentMethodId}`,
  });
};

export interface Invoice {
  id: string;
  number: string | null;
  amount: number;
  currency: string;
  status: string;
  invoicePdf: string | null;
  hostedInvoiceUrl: string | null;
  created: string;
  periodStart: string | null;
  periodEnd: string | null;
  paidAt: string | null;
  description: string;
}

export interface InvoicesResponse {
  invoices: Invoice[];
}

export const getInvoices = async () => {
  return call<{ data: InvoicesResponse }>({
    method: 'GET',
    path: `v1/stripe/invoices`,
  });
};

export const getInvoicePdfUrl = async (invoiceId: string) => {
  return call<{ data: { pdfUrl: string } }>({
    method: 'GET',
    path: `v1/stripe/invoices/${invoiceId}/pdf`,
  });
};
