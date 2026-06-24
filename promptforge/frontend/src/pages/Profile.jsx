import { useState } from 'react';
import toast from 'react-hot-toast';
import Sidebar from '../components/layout/Sidebar';
import useAuthStore from '../store/authStore';
import { userAPI } from '../services/api';

const Profile = () => {
  const { user, updateUser } = useAuthStore();

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [occupation, setOccupation] = useState(user?.occupation || '');
  const [isSaving, setIsSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const { data } = await userAPI.updateProfile({ name, bio, occupation });
      updateUser(data.user);
      toast.success('Profile updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      toast.error('Please fill in both password fields');
      return;
    }
    setIsChangingPassword(true);
    try {
      await userAPI.changePassword({ currentPassword, newPassword });
      toast.success('Password updated');
      setCurrentPassword('');
      setNewPassword('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="flex h-screen bg-dark-900">
      <Sidebar />

      <main className="flex-1 overflow-y-auto px-6 py-8 md:px-10">
        <div className="max-w-2xl mx-auto space-y-8">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">Profile</h1>
            <p className="text-white/50 text-sm">Manage your account details.</p>
          </div>

          {/* Profile form */}
          <form
            onSubmit={handleSaveProfile}
            className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-sm font-semibold text-white/70 uppercase tracking-wide">
              Account Info
            </h2>

            <div>
              <label className="text-sm text-white/70 mb-1 block">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary-500 transition-colors"
              />
            </div>

            <div>
              <label className="text-sm text-white/70 mb-1 block">Email</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white/40 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="text-sm text-white/70 mb-1 block">Occupation</label>
              <input
                type="text"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                placeholder="e.g. Product Designer"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 transition-colors"
              />
            </div>

            <div>
              <label className="text-sm text-white/70 mb-1 block">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                placeholder="Tell us a bit about yourself"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/30 resize-none focus:outline-none focus:border-primary-500 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white font-medium px-5 py-2.5 rounded-xl transition-colors"
            >
              {isSaving ? 'Saving...' : 'Save changes'}
            </button>
          </form>

          {/* Password form */}
          <form
            onSubmit={handleChangePassword}
            className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-sm font-semibold text-white/70 uppercase tracking-wide">
              Change Password
            </h2>

            <div>
              <label className="text-sm text-white/70 mb-1 block">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 transition-colors"
              />
            </div>

            <div>
              <label className="text-sm text-white/70 mb-1 block">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isChangingPassword}
              className="bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white font-medium px-5 py-2.5 rounded-xl transition-colors"
            >
              {isChangingPassword ? 'Updating...' : 'Update password'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default Profile;
