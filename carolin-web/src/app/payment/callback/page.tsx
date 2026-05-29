'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import Link from 'next/link';

function PaymentCallbackContent() {
  const searchParams = useSearchParams();
  
  const authority = searchParams.get('Authority');
  const status = searchParams.get('Status');
  
  const [isVerifying, setIsVerifying] = useState(true);
  const [verificationResult, setVerificationResult] = useState<{success: boolean, message: string} | null>(null);

  useEffect(() => {
    const verifyPayment = async () => {
      // Basic param validation
      if (!authority) {
        setVerificationResult({ success: false, message: 'Invalid callback parameters.' });
        setIsVerifying(false);
        return;
      }

      // If the user cancelled on the ZarinPal page
      if (status !== 'OK') {
        setVerificationResult({ success: false, message: 'Payment was canceled or failed at the gateway.' });
        setIsVerifying(false);
        return;
      }

      try {
        // Ping our secure backend Server-to-Server endpoint
        const data = await api.post<{success: boolean, message: string}>('/payment/verify', { authority });
        setVerificationResult(data);
      } catch (err: any) {
        setVerificationResult({ success: false, message: err.message || 'Payment verification failed.' });
      } finally {
        setIsVerifying(false);
      }
    };

    verifyPayment();
  }, [authority, status]);

  if (isVerifying) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <svg className="animate-spin h-12 w-12 text-brand-400 mb-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <h2 className="text-xl font-bold text-white">Verifying your payment...</h2>
        <p className="text-slate-400 mt-2">Please do not close this window.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center flex flex-col items-center justify-center min-h-[60vh]">
      {verificationResult?.success ? (
        <>
          <div className="bg-green-500/20 text-green-400 w-24 h-24 rounded-full flex items-center justify-center mb-8">
            <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">Payment Successful!</h1>
          <p className="text-xl text-slate-400 mb-2 max-w-lg">
            Your transaction was completed successfully.
          </p>
          <p className="text-md text-brand-400 mb-10 font-mono">{verificationResult.message}</p>
        </>
      ) : (
        <>
          <div className="bg-red-500/20 text-red-400 w-24 h-24 rounded-full flex items-center justify-center mb-8">
            <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">Payment Failed</h1>
          <p className="text-xl text-slate-400 mb-10 max-w-lg">
            {verificationResult?.message || "There was an issue processing your payment."}
          </p>
        </>
      )}
      
      <Link href="/account/orders" className="btn-primary py-3 px-8 text-lg inline-block">
        View Order History
      </Link>
    </div>
  );
}

export default function PaymentCallbackPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <svg className="animate-spin h-12 w-12 text-brand-400 mb-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <h2 className="text-xl font-bold text-white">Loading...</h2>
      </div>
    }>
      <PaymentCallbackContent />
    </Suspense>
  );
}
