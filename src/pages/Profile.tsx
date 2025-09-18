import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, Lock, Save } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { NeumorphicCard } from '../components/NeumorphicCard';
import { NeumorphicButton } from '../components/NeumorphicButton';

export const Profile: React.FC = () => {
  const { t, isRTL } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    full_name: user?.fullName || '',
    email: user?.email || '',
  });
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated || !user) {
    return null;
  }

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/profile-management/update`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(profileData),
        }
      );

      const result = await response.json();

      if (result.success) {
        alert(isRTL ? 'تم تحديث الملف الشخصي بنجاح!' : 'Profile updated successfully!');
        // Optionally refresh user data in AuthContext
      } else {
        alert(result.error || (isRTL ? 'حدث خطأ أثناء التحديث' : 'Error updating profile'));
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert(isRTL ? 'حدث خطأ أثناء التحديث' : 'Error updating profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordData.new_password !== passwordData.confirm_password) {
      alert(isRTL ? 'كلمات المرور غير متطابقة' : 'Passwords do not match');
      return;
    }

    if (passwordData.new_password.length < 6) {
      alert(isRTL ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' : 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/profile-management/change-password`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            current_password: passwordData.current_password,
            new_password: passwordData.new_password,
          }),
        }
      );

      const result = await response.json();

      if (result.success) {
        alert(isRTL ? 'تم تغيير كلمة المرور بنجاح!' : 'Password changed successfully!');
        setPasswordData({
          current_password: '',
          new_password: '',
          confirm_password: '',
        });
      } else {
        alert(result.error || (isRTL ? 'حدث خطأ أثناء تغيير كلمة المرور' : 'Error changing password'));
      }
    } catch (error) {
      console.error('Error changing password:', error);
      alert(isRTL ? 'حدث خطأ أثناء تغيير كلمة المرور' : 'Error changing password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <NeumorphicButton
            onClick={() => navigate('/')}
            variant="secondary"
            className="mb-4 flex items-center space-x-2 rtl:space-x-reverse"
          >
            <ArrowLeft className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
            <span>{isRTL ? 'العودة للمتجر' : 'Back to Store'}</span>
          </NeumorphicButton>
          
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {isRTL ? 'الملف الشخصي' : 'Profile'}
          </h1>
          <p className="text-gray-600">
            {isRTL ? 'إدارة معلوماتك الشخصية وإعدادات الحساب' : 'Manage your personal information and account settings'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Profile Information */}
          <NeumorphicCard className="p-6">
            <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
              <NeumorphicCard className="p-2 bg-blue-50" inset>
                <User className="w-5 h-5 text-blue-600" />
              </NeumorphicCard>
              <h2 className="text-xl font-bold text-gray-800">
                {isRTL ? 'المعلومات الشخصية' : 'Personal Information'}
              </h2>
            </div>

            <form onSubmit={handleProfileUpdate} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {isRTL ? 'الاسم الكامل' : 'Full Name'}
                </label>
                <NeumorphicCard inset className="p-1">
                  <input
                    type="text"
                    value={profileData.full_name}
                    onChange={(e) => setProfileData(prev => ({
                      ...prev,
                      full_name: e.target.value
                    }))}
                    required
                    className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                    placeholder={isRTL ? 'أدخل اسمك الكامل' : 'Enter your full name'}
                  />
                </NeumorphicCard>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {isRTL ? 'البريد الإلكتروني' : 'Email Address'}
                </label>
                <NeumorphicCard inset className="p-1">
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData(prev => ({
                      ...prev,
                      email: e.target.value
                    }))}
                    required
                    className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                    placeholder={isRTL ? 'أدخل بريدك الإلكتروني' : 'Enter your email address'}
                  />
                </NeumorphicCard>
              </div>

              <NeumorphicButton
                type="submit"
                loading={loading}
                variant="success"
                className="w-full flex items-center justify-center space-x-2 rtl:space-x-reverse"
              >
                <Save className="w-5 h-5" />
                <span>{isRTL ? 'حفظ التغييرات' : 'Save Changes'}</span>
              </NeumorphicButton>
            </form>
          </NeumorphicCard>

          {/* Change Password */}
          <NeumorphicCard className="p-6">
            <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
              <NeumorphicCard className="p-2 bg-red-50" inset>
                <Lock className="w-5 h-5 text-red-600" />
              </NeumorphicCard>
              <h2 className="text-xl font-bold text-gray-800">
                {isRTL ? 'تغيير كلمة المرور' : 'Change Password'}
              </h2>
            </div>

            <form onSubmit={handlePasswordChange} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {isRTL ? 'كلمة المرور الحالية' : 'Current Password'}
                </label>
                <NeumorphicCard inset className="p-1">
                  <input
                    type="password"
                    value={passwordData.current_password}
                    onChange={(e) => setPasswordData(prev => ({
                      ...prev,
                      current_password: e.target.value
                    }))}
                    required
                    className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                    placeholder={isRTL ? 'أدخل كلمة المرور الحالية' : 'Enter current password'}
                  />
                </NeumorphicCard>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {isRTL ? 'كلمة المرور الجديدة' : 'New Password'}
                </label>
                <NeumorphicCard inset className="p-1">
                  <input
                    type="password"
                    value={passwordData.new_password}
                    onChange={(e) => setPasswordData(prev => ({
                      ...prev,
                      new_password: e.target.value
                    }))}
                    required
                    minLength={6}
                    className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                    placeholder={isRTL ? 'أدخل كلمة المرور الجديدة' : 'Enter new password'}
                  />
                </NeumorphicCard>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {isRTL ? 'تأكيد كلمة المرور الجديدة' : 'Confirm New Password'}
                </label>
                <NeumorphicCard inset className="p-1">
                  <input
                    type="password"
                    value={passwordData.confirm_password}
                    onChange={(e) => setPasswordData(prev => ({
                      ...prev,
                      confirm_password: e.target.value
                    }))}
                    required
                    minLength={6}
                    className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                    placeholder={isRTL ? 'أكد كلمة المرور الجديدة' : 'Confirm new password'}
                  />
                </NeumorphicCard>
              </div>

              <NeumorphicButton
                type="submit"
                loading={loading}
                variant="danger"
                className="w-full flex items-center justify-center space-x-2 rtl:space-x-reverse"
              >
                <Lock className="w-5 h-5" />
                <span>{isRTL ? 'تغيير كلمة المرور' : 'Change Password'}</span>
              </NeumorphicButton>
            </form>
          </NeumorphicCard>
        </div>

        {/* Quick Links */}
        <NeumorphicCard className="mt-8 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            {isRTL ? 'روابط سريعة' : 'Quick Links'}
          </h3>
          <div className="flex flex-wrap gap-4">
            <NeumorphicButton
              onClick={() => navigate('/orders')}
              variant="secondary"
            >
              {isRTL ? 'طلباتي' : 'My Orders'}
            </NeumorphicButton>
            {user.isAdmin && (
              <NeumorphicButton
                onClick={() => navigate('/admin/dashboard')}
                variant="primary"
              >
                {isRTL ? 'لوحة الإدارة' : 'Admin Dashboard'}
              </NeumorphicButton>
            )}
          </div>
        </NeumorphicCard>
      </div>
    </div>
  );
};