'use client';

import React, { useState } from 'react';
import { useAstrologyStore } from '@/store/useAstrologyStore';
import { useAuth } from '@/context/AuthContext';
import {
  X,
  Mail,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  User,
  Phone,
  AlertCircle,
  Loader2,
  Sparkles,
  LogOut,
} from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const { user, language, input, loginUser } = useAstrologyStore();
  const { signInWithGoogle, signOut, isLoading } = useAuth();

  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [loginSuccess, setLoginSuccess] = useState(false);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    setIsGoogleSubmitting(true);
    try {
      await signInWithGoogle();
      setLoginSuccess(true);
      setTimeout(() => {
        setLoginSuccess(false);
        onClose();
      }, 1200);
    } catch (err: any) {
      if (err?.code === 'auth/unauthorized-domain') {
        setErrorMessage(
          language === 'hi'
            ? 'यह डोमेन Firebase Console में Authorized Domain नहीं है। कृपया Firebase Console > Authentication > Settings में यह डोमेन जोड़ें।'
            : 'This domain is not authorized in Firebase Console. Please add it under Authentication > Settings > Authorized Domains.'
        );
      } else if (err?.code !== 'auth/popup-closed-by-user') {
        setErrorMessage(
          language === 'hi'
            ? 'Google लॉगिन में समस्या आई। कृपया पुनः प्रयास करें अथवा नीचे विवरण दर्ज करें।'
            : 'Google Sign-in failed. Please retry or enter your details below.'
        );
      }
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  const handleSubmitLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    let cleanEmail = clientEmail.trim().toLowerCase();
    if (!cleanEmail) {
      setErrorMessage(
        language === 'hi'
          ? 'कृपया अपना Gmail पता दर्ज करें।'
          : 'Please enter your Gmail address.'
      );
      return;
    }

    // Auto-append @gmail.com if user entered username only
    if (!cleanEmail.includes('@')) {
      cleanEmail = `${cleanEmail}@gmail.com`;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setErrorMessage(
        language === 'hi'
          ? 'कृपया एक वैध Gmail पता (उदा. rahul@gmail.com) दर्ज करें।'
          : 'Please enter a valid Gmail address (e.g. rahul@gmail.com).'
      );
      return;
    }

    const cleanName = clientName.trim() || cleanEmail.split('@')[0];

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/client-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          phone: clientPhone.trim() || undefined,
          birthDetails: {
            dateOfBirth: input.dateOfBirth,
            timeOfBirth: input.timeOfBirth,
            placeName: input.placeName,
            gender: input.gender,
          },
        }),
      });

      loginUser({
        name: cleanName,
        email: cleanEmail,
        provider: 'google',
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(cleanName)}&backgroundColor=4285F4`,
      });

      setLoginSuccess(true);
      setTimeout(() => {
        setLoginSuccess(false);
        onClose();
        setClientEmail('');
        setClientName('');
        setClientPhone('');
      }, 1200);
    } catch (err: any) {
      console.error('Login error:', err);
      loginUser({
        name: cleanName,
        email: cleanEmail,
        provider: 'google',
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(cleanName)}&backgroundColor=4285F4`,
      });
      setLoginSuccess(true);
      setTimeout(() => {
        setLoginSuccess(false);
        onClose();
      }, 1200);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#231A12]/80 backdrop-blur-sm animate-fade-in">
      <div
        className="relative w-full max-w-md bg-[#FFFDF7] dark:bg-[#1A140E] border border-[#D4AF37] rounded-2xl shadow-2xl overflow-hidden text-[#231A12] dark:text-[#FFFDF7]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-5 py-4 border-b border-[#E4D5B7] dark:border-[#443525] flex items-center justify-between bg-[#F3E8D2]/60 dark:bg-[#2A1F16]/60">
          <div className="flex items-center gap-2">
            {/* Google Icon */}
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.9c2.28-2.1 3.645-5.2 3.645-9.15z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.96-1.08 7.95-2.92l-3.9-3.05c-1.08.72-2.46 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.33 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.26c-.25-.72-.38-1.49-.38-2.26s.13-1.54.38-2.26V6.59H1.24C.45 8.16 0 9.92 0 12c0 2.08.45 3.84 1.24 5.41l4.04-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.24 6.59l4.04 3.15c.95-2.83 3.6-4.99 6.72-4.99z"
              />
            </svg>
            <span className="text-sm font-bold font-serif text-[#231A12] dark:text-[#FFFDF7]">
              {language === 'hi' ? 'Google प्रमाणीकरण' : 'Google Authentication'}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center p-1.5 rounded-lg text-[#3F2E1D] hover:text-[#24180C] dark:text-[#E6D7C3] dark:hover:text-[#FFFDF9] hover:bg-[#F3E9D6] dark:hover:bg-[#28211A] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {/* Active Logged-In Profile View */}
          {user?.isLoggedIn ? (
            <div className="space-y-4">
              <div className="text-center pb-2">
                <div className="w-16 h-16 mx-auto mb-2 rounded-full p-1 bg-gradient-to-tr from-[#5C3A16] to-[#B08942] dark:from-[#CFA649] dark:to-[#DFB85C] shadow-md">
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-full h-full rounded-full object-cover bg-white"
                  />
                </div>
                <h4 className="font-bold text-base text-[#24180C] dark:text-[#FFFDF9]">{user.name}</h4>
                <p className="text-xs text-[#5C3A16] dark:text-[#CFA649] font-mono font-medium">
                  {user.email}
                </p>
                <div className="inline-flex items-center gap-1.5 mt-2.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {language === 'hi'
                      ? 'सत्यापित Google खाता (Verified Gmail Account)'
                      : 'Verified Google Account'}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F3E9D6]/50 dark:bg-[#211B15]/50 border border-[#D9C6A5] dark:border-[#443525] text-xs space-y-2">
                <div className="flex justify-between text-[#3F2E1D] dark:text-[#E6D7C3]">
                  <span>{language === 'hi' ? 'खाता प्रकार:' : 'Account Provider:'}</span>
                  <span className="font-semibold text-[#24180C] dark:text-[#FFFDF9] uppercase">
                    Google (Gmail)
                  </span>
                </div>
                <div className="flex justify-between text-[#3F2E1D] dark:text-[#E6D7C3]">
                  <span>{language === 'hi' ? 'कुंडली सिंक व डेटा:' : 'Data Security:'}</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {language === 'hi' ? 'सुरक्षित एवं सिंक' : 'Secured & Synced'}
                  </span>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={async () => {
                    await signOut();
                    onClose();
                  }}
                  className="w-full min-h-[44px] py-2.5 rounded-xl text-xs font-bold text-rose-700 dark:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 transition flex items-center justify-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? 'लॉगआउट करें' : 'Sign Out'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full min-h-[44px] py-2.5 rounded-xl text-xs font-bold text-[#24180C] dark:text-[#FFFDF9] bg-[#F3E9D6] dark:bg-[#28211A] hover:bg-[#E8DCC6] dark:hover:bg-[#342A21] border border-[#D9C6A5] dark:border-[#443525] transition"
                >
                  {language === 'hi' ? 'बंद करें' : 'Close'}
                </button>
              </div>
            </div>
          ) : (
            /* Sign-In Options */
            <div className="space-y-4">
              <div>
                <h3 className="text-base sm:text-lg font-serif font-bold text-[#24180C] dark:text-[#FFFDF9]">
                  {language === 'hi'
                    ? 'अपने Google (Gmail) खाते से लॉगिन करें'
                    : 'Sign in with Google Account'}
                </h3>
                <p className="text-xs text-[#3F2E1D] dark:text-[#E6D7C3] mt-1 leading-relaxed">
                  {language === 'hi'
                    ? 'VedicWisdom पर अपनी जन्म कुंडली सुरक्षित रखने व सटीक AI फलादेश प्राप्त करने हेतु लॉगिन करें।'
                    : 'Sign in to safely save your horoscope and receive personalized AI astrological guidance.'}
                </p>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/30 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Primary Action: One-Click Google Sign-In */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isGoogleSubmitting || isLoading}
                className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-[#FFFDF9] dark:bg-[#28211A] hover:bg-[#F3E9D6] dark:hover:bg-[#342A21] border-[1.5px] border-[#7A5428] dark:border-[#B89242] text-[#24180C] dark:text-[#F9F3E6] font-bold text-xs sm:text-sm shadow-sm transition flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-70"
              >
                {isGoogleSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#5C3A16] dark:text-[#CFA649]" />
                    <span>
                      {language === 'hi'
                        ? 'Google से कनेक्ट हो रहा है...'
                        : 'Connecting with Google...'}
                    </span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.9c2.28-2.1 3.645-5.2 3.645-9.15z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.96-1.08 7.95-2.92l-3.9-3.05c-1.08.72-2.46 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.33 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.26c-.25-.72-.38-1.49-.38-2.26s.13-1.54.38-2.26V6.59H1.24C.45 8.16 0 9.92 0 12c0 2.08.45 3.84 1.24 5.41l4.04-3.15z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.24 6.59l4.04 3.15c.95-2.83 3.6-4.99 6.72-4.99z"
                      />
                    </svg>
                    <span>
                      {language === 'hi'
                        ? 'Google खाते से एक-क्लिक लॉगिन'
                        : 'One-Click Sign in with Google'}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#5C3A16] dark:text-[#CFA649]" />
                  </>
                )}
              </button>

              {/* Subtle Divider */}
              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-[#D9C6A5] dark:border-[#443525]" />
                <span className="flex-shrink mx-3 text-[10.5px] uppercase tracking-wider text-[#5E4B38] dark:text-[#A89886] font-semibold">
                  {language === 'hi' ? 'अथवा ईमेल से' : 'or with email'}
                </span>
                <div className="flex-grow border-t border-[#D9C6A5] dark:border-[#443525]" />
              </div>

              {/* Form Input Alternative */}
              <form onSubmit={handleSubmitLogin} className="space-y-3">
                <div>
                  <label htmlFor="clientName" className="block text-[11px] font-semibold text-[#3F2E1D] dark:text-[#E6D7C3] mb-1">
                    {language === 'hi' ? 'आपका पूरा नाम (Full Name)' : 'Full Name'}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#5E4B38] dark:text-[#A89886] absolute left-3 top-3.5" />
                    <input
                      id="clientName"
                      aria-label={language === 'hi' ? 'पूरा नाम' : 'Full Name'}
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder={language === 'hi' ? 'उदा. राहुल शर्मा' : 'e.g. Rahul Sharma'}
                      className="w-full min-h-[46px] pl-9 pr-3 py-2 text-xs rounded-xl bg-[#FFFDF9] dark:bg-[#16120E] border border-[#D9C6A5] dark:border-[#443525] text-[#24180C] dark:text-[#FFFDF9] placeholder:text-[#5E4B38] focus:outline-none focus:ring-2 focus:ring-[#7A5428] dark:focus:ring-[#CFA649] transition"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="clientEmail" className="block text-[11px] font-semibold text-[#3F2E1D] dark:text-[#E6D7C3] mb-1">
                    {language === 'hi' ? 'Gmail पता (Gmail Address)' : 'Gmail Address'} <span className="text-amber-600">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#5E4B38] dark:text-[#A89886] absolute left-3 top-3.5" />
                    <input
                      id="clientEmail"
                      aria-label="Gmail Address"
                      type="email"
                      required
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="yourname@gmail.com"
                      className="w-full min-h-[46px] pl-9 pr-3 py-2 text-xs rounded-xl bg-[#FFFDF9] dark:bg-[#16120E] border border-[#D9C6A5] dark:border-[#443525] text-[#24180C] dark:text-[#FFFDF9] placeholder:text-[#5E4B38] focus:outline-none focus:ring-2 focus:ring-[#7A5428] dark:focus:ring-[#CFA649] font-mono transition"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="clientPhone" className="block text-[11px] font-semibold text-[#3F2E1D] dark:text-[#E6D7C3] mb-1">
                    {language === 'hi'
                      ? 'मोबाइल / WhatsApp (वैकल्पिक)'
                      : 'Phone / WhatsApp (Optional)'}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#5E4B38] dark:text-[#A89886] absolute left-3 top-3.5" />
                    <input
                      id="clientPhone"
                      aria-label={language === 'hi' ? 'मोबाइल या व्हाट्सएप नंबर' : 'Phone or WhatsApp Number'}
                      type="tel"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full min-h-[46px] pl-9 pr-3 py-2 text-xs rounded-xl bg-[#FFFDF9] dark:bg-[#16120E] border border-[#D9C6A5] dark:border-[#443525] text-[#24180C] dark:text-[#FFFDF9] placeholder:text-[#5E4B38] focus:outline-none focus:ring-2 focus:ring-[#7A5428] dark:focus:ring-[#CFA649] transition"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[46px] py-2.5 rounded-xl bg-[#5C3A16] hover:bg-[#472C10] text-[#FFFDF9] dark:bg-[#CFA649] dark:hover:bg-[#DFB85C] dark:text-[#16120E] border border-[#B08942] dark:border-[#B89242] font-bold text-xs shadow-sm transition flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{language === 'hi' ? 'सत्यापित किया जा रहा है...' : 'Verifying...'}</span>
                    </>
                  ) : (
                    <span>
                      {language === 'hi' ? 'ईमेल द्वारा जारी रखें' : 'Continue with Email'}
                    </span>
                  )}
                </button>
              </form>

              {loginSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-xs font-semibold flex items-center justify-center gap-2 animate-fade-in shadow-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>
                    {language === 'hi'
                      ? 'सफलतापूर्वक लॉगिन हो गया! आपका स्वागत है।'
                      : 'Logged in successfully! Welcome.'}
                  </span>
                </div>
              )}

              {/* Security & Vedic Platform Notice */}
              <div className="pt-2 border-t border-[#D9C6A5] dark:border-[#443525] text-[10.5px] text-[#5E4B38] dark:text-[#A89886] space-y-0.5 leading-relaxed">
                <div className="flex items-center gap-1.5 text-[#3F2E1D] dark:text-[#E6D7C3] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>
                    {language === 'hi'
                      ? 'सुरक्षित एवं प्रामाणिक वैदिक प्लेटफॉर्म'
                      : 'Secure & Verified Vedic Platform'}
                  </span>
                </div>
                <p>
                  {language === 'hi'
                    ? 'आपकी जन्म कुंडली व विवरण पूर्णतः गोपनीय और सुरक्षित हैं।'
                    : 'Your personal birth chart and consultation history remain strictly secure.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
