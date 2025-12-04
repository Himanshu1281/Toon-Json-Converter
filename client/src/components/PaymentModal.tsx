import { useState } from 'react';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
}

export default function PaymentModal({ isOpen, onClose, user }: PaymentModalProps) {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/payment/initiate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          amount: '100.00',
          productinfo: 'TOON Parser Access',
          firstname: user.name || 'User',
          email: user.email,
          phone: '9999999999', // Placeholder
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      // Redirect to Easebuzz payment page
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No payment URL received');
      }

    } catch (error) {
      console.error(error);
      alert('Payment initiation failed');
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-panel w-full max-w-md rounded-2xl p-6 md:p-8 transform transition-all shadow-2xl border border-white/10 relative overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl"></div>

        <div className="relative z-10">
          <h2 className="text-3xl font-bold mb-2 text-white">Unlock Parser</h2>
          <p className="text-gray-400 mb-8">One-time payment for a single parse action.</p>

          <div className="bg-white/5 rounded-xl p-6 mb-8 border border-white/5 flex flex-col items-center justify-center">
            <span className="text-gray-400 text-sm uppercase tracking-wider mb-1">Total Amount</span>
            <div className="text-4xl font-bold text-white flex items-start">
              <span className="text-2xl mt-1 mr-1">₹</span>
              100
              <span className="text-lg text-gray-500 self-end mb-1 ml-1">.00</span>
            </div>
          </div>

          <div className="flex flex-col space-y-3">
            <button
              onClick={handlePayment}
              disabled={loading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-green-500/20 transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
            >
              {loading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </span>
              ) : (
                'Pay Now'
              )}
            </button>
            <button
              onClick={onClose}
              className="w-full py-3.5 px-4 bg-white/5 hover:bg-white/10 text-gray-300 font-medium rounded-xl transition-colors border border-white/5 hover:border-white/10"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
