import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, MessageSquare, Star, ArrowRight } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import useAuthStore from '../store/authStore';
import useChatStore from '../store/chatStore';

const Dashboard = () => {
  const { user } = useAuthStore();
  const { chats, isLoadingChats, fetchChats } = useChatStore();

  useEffect(() => {
    fetchChats();
  }, []);

  const favoriteCount = chats.filter((c) => c.isFavorite).length;

  return (
    <div className="flex h-screen bg-dark-900">
      <Sidebar />

      <main className="flex-1 overflow-y-auto px-6 py-8 md:px-10">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white mb-1">
              Welcome back, {user?.name?.split(' ')[0] || 'there'} 👋
            </h1>
            <p className="text-white/50 text-sm">
              Here's a quick look at your prompt activity.
            </p>
          </div>

          {/* Stats cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <div className="flex items-center gap-2 text-white/50 text-sm mb-2">
                <MessageSquare size={16} />
                Total Chats
              </div>
              <p className="text-3xl font-bold text-white">{chats.length}</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <div className="flex items-center gap-2 text-white/50 text-sm mb-2">
                <Star size={16} />
                Favorites
              </div>
              <p className="text-3xl font-bold text-white">{favoriteCount}</p>
            </div>
            <div className="bg-primary-500/10 border border-primary-500/30 rounded-2xl p-5 flex flex-col justify-between">
              <div className="flex items-center gap-2 text-primary-300 text-sm mb-2">
                <Sparkles size={16} />
                New idea?
              </div>
              <Link
                to="/studio"
                className="inline-flex items-center gap-1 text-sm font-medium text-white hover:gap-2 transition-all"
              >
                Open AI Studio <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Recent chats */}
          <div>
            <h2 className="text-lg font-semibold text-white mb-4">Recent Chats</h2>

            {isLoadingChats && (
              <p className="text-white/40 text-sm">Loading chats...</p>
            )}

            {!isLoadingChats && chats.length === 0 && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
                <p className="text-white/50 mb-4">
                  You haven't started any chats yet.
                </p>
                <Link
                  to="/studio"
                  className="inline-block bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors"
                >
                  Start your first prompt
                </Link>
              </div>
            )}

            <div className="space-y-2">
              {chats.slice(0, 8).map((chat) => (
                <Link
                  key={chat.id}
                  to="/studio"
                  className="flex items-center justify-between bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-4 py-3 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <MessageSquare size={16} className="text-white/40 flex-shrink-0" />
                    <span className="text-sm text-white/80 truncate">{chat.title}</span>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {chat.isFavorite && (
                      <Star size={14} className="text-yellow-400 fill-yellow-400" />
                    )}
                    <span className="text-xs text-white/30 uppercase">{chat.provider}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
