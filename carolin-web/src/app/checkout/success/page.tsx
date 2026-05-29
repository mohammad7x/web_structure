import Link from 'next/link';

export default function CheckoutSuccessPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center flex flex-col items-center justify-center min-h-[60vh]">
      <div className="bg-brand-500/20 text-brand-400 w-24 h-24 rounded-full flex items-center justify-center mb-8">
        <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h1 className="text-4xl font-bold text-white mb-4">Order Placed Successfully!</h1>
      <p className="text-xl text-slate-400 mb-10 max-w-lg">
        Thank you for shopping with Caroline. We've received your order and will begin processing it shortly.
      </p>
      <Link href="/" className="btn-primary py-3 px-8 text-lg inline-block">
        Continue Shopping
      </Link>
    </div>
  );
}
