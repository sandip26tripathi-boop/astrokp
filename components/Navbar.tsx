'use client';

import React, { useState, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useTheme } from 'next-themes';
import { useAstrologyStore } from '@/store/useAstrologyStore';
import { useAuth } from '@/context/AuthContext';
import { t } from '@/lib/i18n';
import {
  Sparkles,
  Sun,
  Moon,
  Globe,
  Download,
  Crown,
  Compass,
  User,
  LogIn,
  LogOut,
  Lock,
  Loader2,
  ChevronDown,
} from 'lucide-react';
import TriangleLogo from './TriangleLogo';

const LoginModal = dynamic(() => import('./LoginModal'), { ssr: false });
const SavedKundlisModal = dynamic(() => import('./SavedKundlisModal'), { ssr: false });

interface NavbarProps {
  onOpenReport: () => void;
}

export default function Navbar({ onOpenReport }: NavbarProps) {
  const { theme, setTheme } = useTheme();
  const { language, setLanguage } = useAstrologyStore();
  const { user, signInWithGoogle, signOut, isLoading, savedKundlis } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showVaultModal, setShowVaultModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [lockedToast, setLockedToast] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Close user dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleGoogleClick = async () => {
    if (isSigningIn) return;
    setIsSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      // If popup blocked or cancelled, open fallback modal
      if (err?.code !== 'auth/popup-closed-by-user') {
        setShowLoginModal(true);
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleLockedClick = () => {
    const msg =
      language === 'hi'
        ? '🔒 प्रीमियम सुविधाएं वर्तमान में लॉक हैं और जल्द ही शुरू हो रही हैं'
        : '🔒 Premium features are currently locked and launching soon';
    setLockedToast(msg);
    setTimeout(() => {
      setLockedToast((current) => (current === msg ? null : current));
    }, 3500);
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-[#FFFDF7]/95 dark:bg-[#1A140E]/95 border-b border-[#E4D5B7] dark:border-[#443525] transition-colors shadow-sandalwood overflow-visible box-border">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 min-h-[56px] sm:min-h-[64px] py-1.5 sm:py-3 flex items-center justify-between gap-1 sm:gap-4 overflow-visible box-border">
          {/* Logo & Brand */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink min-w-0">
            <TriangleLogo size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <span className="font-serif font-black text-sm sm:text-xl tracking-tight text-[#231A12] dark:text-[#FFFDF7] truncate">
                  VedicWisdom
                </span>
                <span className="text-[7.5px] sm:text-[10px] font-bold px-1 sm:px-1.5 py-0.2 rounded bg-[#F3E8D2] text-[#B87314] dark:bg-[#2A1F16] dark:text-[#D4AF37] border border-[#E4D5B7] dark:border-[#443525] shrink-0">
                  PRO
                </span>
              </div>
              <div className="hidden md:block">
                <p className="text-[9.5px] sm:text-[10px] font-medium text-[#5C4D3C] dark:text-[#D8C39E] leading-tight">
                  Ancient Jyotish Wisdom, Modern AI Precision.
                </p>
                <p className="text-[8.5px] sm:text-[9px] font-medium text-[#5C4D3C] dark:text-[#D4AF37]/90 leading-tight">
                  शास्त्रीय ज्योतिष की गहराई, आधुनिक AI की सटीकता।
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Language Switcher */}
            <div className="flex items-center rounded-xl bg-[#F3E8D2] dark:bg-[#2A1F16] border border-[#E4D5B7] dark:border-[#443525] p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-label="Switch language to English"
                className={`min-h-[36px] min-w-[36px] px-2 py-1 text-xs font-semibold rounded-lg flex items-center justify-center transition ${
                  language === 'en'
                    ? 'bg-[#B87314] text-[#FFFDF7] shadow-sm'
                    : 'text-[#5C4D3C] dark:text-[#D8C39E] hover:text-[#231A12] dark:hover:text-[#FFFDF7]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                aria-label="हिंदी भाषा चुनें"
                className={`min-h-[36px] min-w-[36px] px-2 py-1 text-xs font-semibold rounded-lg flex items-center justify-center transition ${
                  language === 'hi'
                    ? 'bg-[#B87314] text-[#FFFDF7] shadow-sm'
                    : 'text-[#5C4D3C] dark:text-[#D8C39E] hover:text-[#231A12] dark:hover:text-[#FFFDF7]'
                }`}
              >
                हिं
              </button>
            </div>

            {/* Multi-Kundli Account Vault Trigger */}
            <button
              type="button"
              onClick={() => setShowVaultModal(true)}
              aria-label={language === 'hi' ? 'मेरी सुरक्षित कुंडलियाँ' : 'Saved Kundlis Vault'}
              className="flex items-center gap-1 min-h-[36px] px-2 sm:px-2.5 py-1.5 rounded-xl bg-[#FFFDF7] dark:bg-[#231A12] hover:bg-[#F3E8D2] dark:hover:bg-[#2A1F16] border border-[#D4AF37] text-[#231A12] dark:text-[#FFFDF7] text-[10.5px] sm:text-xs font-semibold shadow-sm transition active:scale-95 shrink-0"
              title={language === 'hi' ? 'मेरी सुरक्षित कुंडलियाँ (Vault)' : 'Saved Kundlis Vault'}
            >
              <span className="text-sm">📂</span>
              <span className="hidden sm:inline">
                {language === 'hi' ? 'कुंडलियाँ' : 'Kundlis'}
              </span>
              {savedKundlis.length > 0 && (
                <span className="px-1 py-0.2 rounded-full text-[9px] bg-[#B87314] text-[#FFFDF7] font-bold">
                  {savedKundlis.length}
                </span>
              )}
            </button>

            {/* Google Sign-In / Authenticated User Pill & Sign Out Controls */}
            {user?.isLoggedIn ? (
              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0" ref={userMenuRef}>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    aria-expanded={showUserMenu}
                    aria-label={user.name || 'Account menu'}
                    className="flex items-center gap-1 min-h-[36px] px-1.5 py-1 sm:px-2.5 sm:py-1.5 rounded-xl bg-[#FFFDF7] dark:bg-[#231A12] hover:bg-[#F3E8D2] dark:hover:bg-[#2A1F16] border border-[#D4AF37] text-[#231A12] dark:text-[#FFFDF7] transition text-[10.5px] sm:text-xs font-semibold shadow-sm shrink-0"
                    title={user.email}
                  >
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-5 h-5 rounded-full border border-[#D4AF37] object-cover shrink-0"
                    />
                    <span className="hidden md:inline max-w-[80px] truncate font-medium">
                      {user.name.split(' ')[0]}
                    </span>
                    <ChevronDown className="w-3 h-3 text-[#5C4D3C] dark:text-[#D4AF37] shrink-0" />
                  </button>

                  {/* Sleek User Profile & Logout Dropdown with High z-index & no clipping */}
                  {showUserMenu && (
                    <div className="absolute right-0 top-full mt-1.5 w-56 sm:w-64 rounded-xl bg-[#FFFDF7] dark:bg-[#1E1710] border-2 border-[#D4AF37] shadow-2xl p-2 z-[999] animate-fade-in text-xs">
                      <div className="px-2.5 py-2 border-b border-[#E4D5B7] dark:border-[#443525] mb-1">
                        <p className="font-bold text-[#231A12] dark:text-[#FFFDF7] truncate">{user.name}</p>
                        <p className="text-[10.5px] text-[#574838] dark:text-[#A89886] font-mono truncate">{user.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowUserMenu(false);
                          setShowVaultModal(true);
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-lg text-[#5C4D3C] dark:text-[#D8C39E] hover:bg-[#F3E8D2] dark:hover:bg-[#2A1F16] flex items-center gap-2 transition"
                      >
                        <span>📂</span>
                        <span>
                          {language === 'hi'
                            ? `सुरक्षित कुंडलियाँ (${savedKundlis.length})`
                            : `Saved Kundlis (${savedKundlis.length})`}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowUserMenu(false);
                          setShowLoginModal(true);
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-lg text-[#5C4D3C] dark:text-[#D8C39E] hover:bg-[#F3E8D2] dark:hover:bg-[#2A1F16] flex items-center gap-2 transition"
                      >
                        <User className="w-3.5 h-3.5 text-[#B87314]" />
                        <span>{language === 'hi' ? 'खाता विवरण (Account)' : 'Account Details'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          setShowUserMenu(false);
                          await signOut();
                        }}
                        className="w-full text-left px-2.5 py-2 mt-1 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 border border-rose-500/30 flex items-center gap-2 transition font-bold"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{language === 'hi' ? 'लॉगआउट करें (Sign Out)' : 'Sign Out'}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Direct Visible 1-Click Sign-Out Button for effortless mobile/desktop sign-out */}
                <button
                  type="button"
                  onClick={signOut}
                  aria-label={language === 'hi' ? 'साइन आउट' : 'Sign Out'}
                  title={language === 'hi' ? 'साइन आउट करें' : 'Sign Out'}
                  className="min-h-[36px] px-2 py-1 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-[10.5px] sm:text-xs font-bold transition flex items-center gap-1 active:scale-95 shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{language === 'hi' ? 'लॉग आउट' : 'Sign Out'}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleGoogleClick}
                disabled={isSigningIn || isLoading}
                className="flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl text-[10.5px] sm:text-xs font-semibold bg-[#FFFDF7] dark:bg-[#231A12] hover:bg-[#F3E8D2] dark:hover:bg-[#2A1F16] text-[#231A12] dark:text-[#FFFDF7] border border-[#D4AF37] transition shadow-sm active:scale-95 disabled:opacity-70 shrink-0"
                title={language === 'hi' ? 'Google से लॉगिन करें' : 'Sign in with Google'}
              >
                {isSigningIn ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#B87314]" />
                ) : (
                  /* Official Google 'G' Icon */
                  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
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
                )}
                <span className="hidden sm:inline">
                  {language === 'hi' ? 'लॉगिन' : 'Login'}
                </span>
              </button>
            )}

            {/* Dark / Light Toggle */}
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-1.5 sm:p-2 rounded-xl bg-[#F3E8D2] dark:bg-[#2A1F16] border border-[#E4D5B7] dark:border-[#443525] text-[#5C4D3C] dark:text-[#D4AF37] hover:scale-105 transition shrink-0 min-w-[36px] min-h-[36px] sm:min-w-[40px] sm:min-h-[40px] flex items-center justify-center"
              aria-label="Toggle Theme"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {mounted ? (
                theme === 'dark' ? <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" /> : <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              ) : (
                <div className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              )}
            </button>

            {/* Export PDF Button (hidden on mobile, flex on md) */}
            <button
              type="button"
              onClick={onOpenReport}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F3E8D2] dark:bg-[#2A1F16] hover:bg-[#E4D5B7] dark:hover:bg-[#443525] text-[#231A12] dark:text-[#FFFDF7] border border-[#E4D5B7] dark:border-[#443525] transition shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#B87314]" />
              <span>{t('exportPdf', language)}</span>
            </button>
          </div>
        </div>

        {/* Polite Non-intrusive Toast Notification for Locked Premium */}
        {lockedToast && (
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-50 px-4 py-2 rounded-xl bg-slate-900/95 text-white dark:bg-slate-800/95 text-xs font-medium border border-amber-500/40 shadow-2xl backdrop-blur-md flex items-center gap-2 animate-fade-in max-w-[90vw] text-center">
            <span>{lockedToast}</span>
            <button
              type="button"
              onClick={() => setLockedToast(null)}
              className="text-slate-400 hover:text-white text-xs ml-1 font-bold"
            >
              ✕
            </button>
          </div>
        )}
      </header>

      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
      <SavedKundlisModal isOpen={showVaultModal} onClose={() => setShowVaultModal(false)} />
    </>
  );
}
