import { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Camera, Save, User, Mail, GraduationCap, Phone, MapPin, FileText, Link as LinkIcon } from 'lucide-react';
import { updateProfile, uploadAvatar } from '../../store/slices/authSlice';

const YEARS = ['1st', '2nd', '3rd', '4th', 'PG', 'PhD'];

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user, loading } = useSelector(s => s.auth);
  const fileRef = useRef();
  const [form, setForm] = useState({
    name: user?.name || '', college: user?.college || '', department: user?.department || '',
    year: user?.year || '', phone: user?.phone || '', bio: user?.bio || '', location: user?.location || '',
    socialLinks: { instagram: user?.socialLinks?.instagram || '', linkedin: user?.socialLinks?.linkedin || '' },
  });
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);

  const up = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleAvatarChange = e => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = ev => setAvatarPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleAvatarUpload = async () => {
    if (!avatarFile) return;
    const fd = new FormData();
    fd.append('avatar', avatarFile);
    await dispatch(uploadAvatar(fd));
    setAvatarFile(null);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (avatarFile) await handleAvatarUpload();
    await dispatch(updateProfile(form));
  };

  const InputRow = ({ icon, label, children }) => (
    <div>
      <label className="flex items-center gap-1.5 text-sm font-medium mb-1.5 text-[var(--text-secondary)]">
        {icon} {label}
      </label>
      {children}
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl mb-1">Edit Profile</h1>
        <p className="text-[var(--text-secondary)] text-sm">Update your profile information and preferences</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar */}
        <div className="card p-6">
          <h2 className="font-semibold mb-4">Profile Picture</h2>
          <div className="flex items-center gap-6">
            <div className="relative">
              <img src={avatarPreview || user?.avatar?.url || `https://ui-avatars.com/api/?name=${user?.name}&size=96&background=6366f1&color=fff`}
                alt="Avatar" className="w-24 h-24 rounded-2xl object-cover ring-4 ring-indigo-500/20" />
              <button type="button" onClick={() => fileRef.current.click()}
                className="absolute -bottom-2 -right-2 w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-indigo-600 transition-colors">
                <Camera size={15} />
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </div>
            <div>
              <p className="text-sm font-medium mb-1">Upload new photo</p>
              <p className="text-xs text-[var(--text-secondary)]">JPG, PNG or WEBP · Max 5MB</p>
              {avatarFile && (
                <button type="button" onClick={handleAvatarUpload}
                  className="mt-2 text-xs text-indigo-500 hover:underline">Save photo now</button>
              )}
            </div>
          </div>
        </div>

        {/* Personal Info */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold">Personal Information</h2>
          <InputRow icon={<User size={15} />} label="Full Name">
            <input required value={form.name} onChange={e => up('name', e.target.value)} placeholder="Rahul Sharma" className="input" />
          </InputRow>
          <InputRow icon={<GraduationCap size={15} />} label="College / University">
            <input value={form.college} onChange={e => up('college', e.target.value)} placeholder="IIT Delhi" className="input" />
          </InputRow>
          <div className="grid grid-cols-2 gap-4">
            <InputRow icon={<GraduationCap size={15} />} label="Department">
              <input value={form.department} onChange={e => up('department', e.target.value)} placeholder="Computer Science" className="input" />
            </InputRow>
            <InputRow icon={<GraduationCap size={15} />} label="Year">
              <select value={form.year} onChange={e => up('year', e.target.value)} className="input">
                <option value="">Select year</option>
                {YEARS.map(y => <option key={y} value={y}>{y} Year</option>)}
              </select>
            </InputRow>
          </div>
          <InputRow icon={<Phone size={15} />} label="Phone Number">
            <input type="tel" value={form.phone} onChange={e => up('phone', e.target.value)} placeholder="+91 98765 43210" className="input" />
          </InputRow>
          <InputRow icon={<MapPin size={15} />} label="Location">
            <input value={form.location} onChange={e => up('location', e.target.value)} placeholder="New Delhi, India" className="input" />
          </InputRow>
          <InputRow icon={<FileText size={15} />} label="Bio">
            <textarea rows={3} value={form.bio} onChange={e => up('bio', e.target.value)}
              placeholder="Tell other students a bit about yourself..." className="input resize-none" maxLength={500} />
            <p className="text-xs text-[var(--text-secondary)] mt-1">{form.bio.length}/500</p>
          </InputRow>
        </div>

        {/* Social Links */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold">Social Links</h2>
          <InputRow icon={<LinkIcon size={15} />} label="Instagram">
            <input value={form.socialLinks.instagram} onChange={e => up('socialLinks', { ...form.socialLinks, instagram: e.target.value })}
              placeholder="@your_handle" className="input" />
          </InputRow>
          <InputRow icon={<LinkIcon size={15} />} label="LinkedIn">
            <input value={form.socialLinks.linkedin} onChange={e => up('socialLinks', { ...form.socialLinks, linkedin: e.target.value })}
              placeholder="linkedin.com/in/your-name" className="input" />
          </InputRow>
        </div>

        <button type="submit" disabled={loading}
          className="w-full btn-primary py-3.5 flex items-center justify-center gap-2 disabled:opacity-60">
          {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save size={18} /> Save Profile</>}
        </button>
      </form>
    </div>
  );
}
