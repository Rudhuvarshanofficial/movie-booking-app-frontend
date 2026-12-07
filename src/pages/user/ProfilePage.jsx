import { useState } from 'react';
import { User, Save, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phoneNumber: user?.phoneNumber || '',
    location: user?.location || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl border border-zinc-200 p-8">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-zinc-100">
          <div className="w-14 h-14 rounded-full bg-[#5815FD]/10 text-[#5815FD] flex items-center justify-center">
            <User className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-zinc-900">{user?.fullName || 'User Profile'}</h1>
            <p className="text-sm text-zinc-500">
              {user?.email} &middot; <span className="font-semibold text-[#5815FD]">{user?.role}</span>
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Full Name</label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 focus:border-[#5815FD] focus:ring-2 focus:ring-[#5815FD]/15 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Phone Number</label>
            <input
              type="tel"
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 focus:border-[#5815FD] focus:ring-2 focus:ring-[#5815FD]/15 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Location / City</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 focus:border-[#5815FD] focus:ring-2 focus:ring-[#5815FD]/15 outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-[#5815FD] hover:bg-[#4910D6] text-white font-semibold px-6 py-2.5 rounded-xl transition flex items-center gap-2 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
}
