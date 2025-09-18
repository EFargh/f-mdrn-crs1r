import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, User, Mail, Lock } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { NeumorphicCard } from './NeumorphicCard';
import { NeumorphicButton } from './NeumorphicButton';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { t, isRTL } = useLanguage();
  const { login, register, user } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let success = false;
      if (isLogin) {
        success = await login(formData.email, formData.password);
      } else {
        if (formData.password !== formData.confirmPassword) {
          alert('Passwords do not match');
          return;
        }
        success = await register(formData.name, formData.email, formData.password);
      }

      if (success) {
        onClose();
        setFormData({ name: '', email: '', password: '', confirmPassword: '' });
        
        // Redirect based on user role
        setTimeout(() => {
          if (user?.isAdmin) {
            navigate('/admin/dashboard');
          } else {
            navigate('/');
          }
        }, 100); // Small delay to ensure modal closes first
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <NeumorphicCard className="w-full max-w-md">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3 rtl:space-x-reverse">
              <User className="w-6 h-6 text-gray-700" />
              <h2 className="text-2xl font-bold text-gray-800">
                {isLogin ? t('login') : t('register')}
              </h2>
            </div>
            <NeumorphicButton onClick={onClose} variant="secondary" size="sm">
              <X className="w-5 h-5" />
            </NeumorphicButton>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('auth.name')}
                </label>
                <NeumorphicCard inset className="p-1">
                  <div className="flex items-center">
                    <User className={`w-5 h-5 text-gray-400 ${isRTL ? 'mr-3' : 'ml-3'}`} />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required={!isLogin}
                      className={`flex-1 bg-transparent border-none outline-none text-gray-700 ${isRTL ? 'text-right mr-3' : 'text-left ml-3'}`}
                      placeholder={t('auth.name')}
                    />
                  </div>
                </NeumorphicCard>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('auth.email')}
              </label>
              <NeumorphicCard inset className="p-1">
                <div className="flex items-center">
                  <Mail className={`w-5 h-5 text-gray-400 ${isRTL ? 'mr-3' : 'ml-3'}`} />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className={`flex-1 bg-transparent border-none outline-none text-gray-700 ${isRTL ? 'text-right mr-3' : 'text-left ml-3'}`}
                    placeholder={t('auth.email')}
                  />
                </div>
              </NeumorphicCard>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('auth.password')}
              </label>
              <NeumorphicCard inset className="p-1">
                <div className="flex items-center">
                  <Lock className={`w-5 h-5 text-gray-400 ${isRTL ? 'mr-3' : 'ml-3'}`} />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                    className={`flex-1 bg-transparent border-none outline-none text-gray-700 ${isRTL ? 'text-right mr-3' : 'text-left ml-3'}`}
                    placeholder={t('auth.password')}
                  />
                </div>
              </NeumorphicCard>
            </div>

            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('auth.confirmPassword')}
                </label>
                <NeumorphicCard inset className="p-1">
                  <div className="flex items-center">
                    <Lock className={`w-5 h-5 text-gray-400 ${isRTL ? 'mr-3' : 'ml-3'}`} />
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      required={!isLogin}
                      className={`flex-1 bg-transparent border-none outline-none text-gray-700 ${isRTL ? 'text-right mr-3' : 'text-left ml-3'}`}
                      placeholder={t('auth.confirmPassword')}
                    />
                  </div>
                </NeumorphicCard>
              </div>
            )}

            {/* Submit Button */}
            <NeumorphicButton
              type="submit"
              loading={loading}
              variant="primary"
              size="lg"
              className="w-full"
            >
              {isLogin ? t('nav.login') : t('nav.register')}
            </NeumorphicButton>
          </form>

          {/* Toggle Auth Mode */}
          <div className="mt-4 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-blue-600 hover:text-blue-700 transition-colors duration-200"
            >
              {isLogin 
                ? (isRTL ? 'ليس لديك حساب؟ إنشاء حساب جديد' : "Don't have an account? Register")
                : (isRTL ? 'لديك حساب؟ تسجيل الدخول' : 'Already have an account? Login')
              }
            </button>
          </div>
        </div>
      </NeumorphicCard>
    </div>
  );
};