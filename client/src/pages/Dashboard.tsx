import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PaymentModal from '../components/PaymentModal';
import ParserVisualizer from '../components/ParserVisualizer';

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [hasPaid, setHasPaid] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token || !userData) {
      navigate('/login');
      return;
    }
    setUser(JSON.parse(userData));

    // Check payment status from backend - REMOVED for Pay-Per-Parse (refresh resets state)
    // const checkPayment = async () => { ... };
    // checkPayment();

    const paymentStatus = searchParams.get('payment');
    if (paymentStatus === 'success') {
      setHasPaid(true);
    }
  }, [navigate, searchParams]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleParseComplete = () => {
    setHasPaid(false);
  };

  return (
    <div className="min-h-screen text-white flex flex-col bg-transparent">
      {/* Navbar */}
      <nav className="glass sticky top-0 z-50 px-6 py-4 flex justify-between items-center border-b border-white/10">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center font-bold text-lg shadow-lg">
            T
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
            TOON Parser
          </h1>
        </div>
        
        <div className="flex items-center space-x-6">
          <span className="text-gray-300 text-sm font-medium tracking-wide">
            {user?.email}
          </span>
          <button
            onClick={handleLogout}
            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/50 px-4 py-1.5 rounded-full text-sm transition-all duration-300 hover:shadow-[0_0_10px_rgba(239,68,68,0.3)]"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow p-4 md:p-6 w-full max-w-7xl mx-auto">
        <div className="glass-panel rounded-2xl p-4 md:p-6 h-auto lg:h-[calc(100vh-120px)] shadow-2xl border border-white/5 flex flex-col">
          <ParserVisualizer
            hasPaid={hasPaid}
            onPayClick={() => setShowPaymentModal(true)}
            onParseComplete={handleParseComplete}
          />
        </div>
      </main>

      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        user={user || {}}
      />
    </div>
  );
}
