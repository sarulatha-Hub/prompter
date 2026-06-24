import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-dark-900 text-center px-4">
      <div className="w-12 h-12 bg-primary-500/20 rounded-xl flex items-center justify-center mb-6">
        <Zap size={20} className="text-primary-400" />
      </div>
      <h1 className="text-5xl font-bold text-white mb-2">404</h1>
      <p className="text-white/50 mb-8">This page doesn't exist.</p>
      <Link
        to="/dashboard"
        className="bg-primary-500 hover:bg-primary-600 text-white font-medium px-5 py-2.5 rounded-xl transition-colors"
      >
        Back to Dashboard
      </Link>
    </div>
  );
};

export default NotFound;
