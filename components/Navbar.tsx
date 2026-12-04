'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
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
  BookOpen,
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
      <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-[#FFFDF9]/95 dark:bg-[#16120E]/95 border-b border-[#D9C6A5] dark:border-[#443525] transition-colors shadow-sandalwood overflow-visible box-border">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 min-h-[58px] sm:min-h-[66px] py-2 sm:py-3 flex items-center justify-between gap-2 sm:gap-4 overflow-visible box-border">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-2 sm:gap-3 shrink min-w-0 hover:opacity-90 transition">
            <TriangleLogo size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-serif font-black text-sm sm:text-xl tracking-tight text-[#24180C] dark:text-[#FFFDF9] truncate">
                  VedicWisdom
                </span>
                <span className="text-[8px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#F3E9D6] text-[#5C3A16] dark:bg-[#28211A] dark:text-[#CFA649] border border-[#B08942] dark:border-[#B89242] shrink-0">
                  PRO
                </span>
              </div>
              <div className="hidden md:block">
                <p className="text-[10px] font-medium text-[#3F2E1D] dark:text-[#E6D7C3] leading-tight">
                  Ancient Jyotish Wisdom, Modern AI Precision.
                </p>
                <p className="text-[9px] font-medium text-[#3F2E1D] dark:text-[#CFA649]/90 leading-tight">
                  शास्त्रीय ज्योतिष की गहराई, आधुनिक AI की सटीकता।
                </p>
              </div>
            </div>
          </Link>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* KP Insights Hub Link */}
            <Link
              href="/kp-insights"
              className="min-h-[46px] hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#EBF5EE] hover:bg-[#D6EAD9] text-[#1F4D30] dark:bg-[#1E3828] dark:hover:bg-[#284B35] dark:text-[#A8E6BE] border-[1.5px] border-[#6B9977] dark:border-[#4E9F70] transition shrink-0"
            >
              <BookOpen className="w-4 h-4" />
              <span>{language === 'hi' ? 'KP लेख' : 'KP Insights'}</span>
            </Link>

            {/* Language Switcher */}
            <div className="min-h-[46px] flex items-center rounded-xl bg-[#FFFDF9] dark:bg-[#28211A] border-[1.5px] border-[#7A5428] dark:border-[#B89242] p-1 gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-label="Switch language to English"
                className={`min-h-[38px] min-w-[38px] px-2.5 py-1 text-xs font-bold rounded-lg flex items-center justify-center transition ${
                  language === 'en'
                    ? 'bg-[#5C3A16] text-[#FFFDF9] dark:bg-[#CFA649] dark:text-[#16120E] shadow-sm'
                    : 'text-[#24180C] dark:text-[#F9F3E6] hover:bg-[#F3E9D6] dark:hover:bg-[#342A21]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                aria-label="हिंदी भाषा चुनें"
                className={`min-h-[38px] min-w-[38px] px-2.5 py-1 text-xs font-bold rounded-lg flex items-center justify-center transition ${
                  language === 'hi'
                    ? 'bg-[#5C3A16] text-[#FFFDF9] dark:bg-[#CFA649] dark:text-[#16120E] shadow-sm'
                    : 'text-[#24180C] dark:text-[#F9F3E6] hover:bg-[#F3E9D6] dark:hover:bg-[#342A21]'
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
              className="flex items-center gap-1.5 min-h-[46px] px-3 sm:px-3.5 py-2 rounded-xl bg-[#FFFDF9] dark:bg-[#28211A] hover:bg-[#F3E9D6] dark:hover:bg-[#342A21] border-[1.5px] border-[#7A5428] dark:border-[#B89242] text-[#24180C] dark:text-[#F9F3E6] text-xs sm:text-sm font-semibold shadow-xs transition active:scale-95 shrink-0"
              title={language === 'hi' ? 'मेरी सुरक्षित कुंडलियाँ (Vault)' : 'Saved Kundlis Vault'}
            >
              <span className="text-base">📂</span>
              <span className="hidden sm:inline">
                {language === 'hi' ? 'कुंडलियाँ' : 'Kundlis'}
              </span>
              {savedKundlis.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[#5C3A16] text-[#FFFDF9] dark:bg-[#CFA649] dark:text-[#16120E] font-bold">
                  {savedKundlis.length}
                </span>
              )}
            </button>

            {/* Google Sign-In / Authenticated User Pill & Sign Out Controls */}
            {user?.isLoggedIn ? (
              <div className="flex items-center gap-2 shrink-0" ref={userMenuRef}>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    aria-expanded={showUserMenu}
                    aria-label={user.name || 'Account menu'}
                    className="flex items-center gap-1.5 min-h-[46px] px-2.5 sm:px-3.5 py-2 rounded-xl bg-[#FFFDF9] dark:bg-[#28211A] hover:bg-[#F3E9D6] dark:hover:bg-[#342A21] border-[1.5px] border-[#7A5428] dark:border-[#B89242] text-[#24180C] dark:text-[#F9F3E6] transition text-xs sm:text-sm font-semibold shadow-xs shrink-0"
                    title={user.email}
                  >
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-5 h-5 rounded-full border border-[#B08942] object-cover shrink-0"
                    />
                    <span className="hidden md:inline max-w-[80px] truncate font-medium">
                      {user.name.split(' ')[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#3F2E1D] dark:text-[#CFA649] shrink-0" />
                  </button>

                  {/* Sleek User Profile & Logout Dropdown with High z-index & no clipping */}
                  {showUserMenu && (
                    <div className="absolute right-0 top-full mt-1.5 w-56 sm:w-64 rounded-xl bg-[#FFFDF9] dark:bg-[#211B15] border-[1.5px] border-[#7A5428] dark:border-[#B89242] shadow-2xl p-2 z-[999] animate-fade-in text-xs">
                      <div className="px-2.5 py-2 border-b border-[#D9C6A5] dark:border-[#443525] mb-1">
                        <p className="font-bold text-[#24180C] dark:text-[#FFFDF9] truncate">{user.name}</p>
                        <p className="text-[11px] text-[#5E4B38] dark:text-[#A89886] font-mono truncate">{user.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowUserMenu(false);
                          setShowVaultModal(true);
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg text-[#3F2E1D] dark:text-[#E6D7C3] hover:bg-[#F3E9D6] dark:hover:bg-[#28211A] flex items-center gap-2 transition"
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
                        className="w-full text-left px-3 py-2 rounded-lg text-[#3F2E1D] dark:text-[#E6D7C3] hover:bg-[#F3E9D6] dark:hover:bg-[#28211A] flex items-center gap-2 transition"
                      >
                        <User className="w-3.5 h-3.5 text-[#5C3A16] dark:text-[#CFA649]" />
                        <span>{language === 'hi' ? 'खाता विवरण (Account)' : 'Account Details'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          setShowUserMenu(false);
                          await signOut();
                        }}
                        className="w-full text-left px-3 py-2 mt-1 rounded-lg bg-rose-500/10 text-rose-700 dark:text-rose-400 hover:bg-rose-500/20 border border-rose-500/30 flex items-center gap-2 transition font-bold"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{language === 'hi' ? 'लॉगआउट करें (Sign Out)' : 'Sign Out'}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Direct Visible 1-Click Sign-Out Button (Primary Action) */}
                <button
                  type="button"
                  onClick={signOut}
                  aria-label={language === 'hi' ? 'साइन आउट' : 'Sign Out'}
                  title={language === 'hi' ? 'साइन आउट करें' : 'Sign Out'}
                  className="min-h-[46px] px-3.5 py-2 rounded-xl bg-[#5C3A16] hover:bg-[#472C10] text-[#FFFDF9] border border-[#B08942] dark:bg-[#CFA649] dark:hover:bg-[#DFB85C] dark:text-[#16120E] text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 active:scale-95 shrink-0 shadow-xs"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">{language === 'hi' ? 'लॉग आउट' : 'Sign Out'}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleGoogleClick}
                disabled={isSigningIn || isLoading}
                className="flex items-center gap-2 min-h-[46px] px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#FFFDF9] dark:bg-[#28211A] hover:bg-[#F3E9D6] dark:hover:bg-[#342A21] text-[#24180C] dark:text-[#F9F3E6] border-[1.5px] border-[#7A5428] dark:border-[#B89242] transition shadow-xs active:scale-95 disabled:opacity-70 shrink-0"
                title={language === 'hi' ? 'Google से लॉगिन करें' : 'Sign in with Google'}
              >
                {isSigningIn ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#5C3A16] dark:text-[#CFA649]" />
                ) : (
                  /* Official Google 'G' Icon */
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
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
              className="min-h-[46px] min-w-[46px] rounded-xl bg-[#FFFDF9] dark:bg-[#28211A] hover:bg-[#F3E9D6] dark:hover:bg-[#342A21] border-[1.5px] border-[#7A5428] dark:border-[#B89242] text-[#24180C] dark:text-[#CFA649] transition shrink-0 flex items-center justify-center"
              aria-label="Toggle Theme"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {mounted ? (
                theme === 'dark' ? <Sun className="w-4 h-4 shrink-0" /> : <Moon className="w-4 h-4 shrink-0" />
              ) : (
                <div className="w-4 h-4" />
              )}
            </button>

            {/* Export PDF Button (Primary Action Button) */}
            <button
              type="button"
              onClick={onOpenReport}
              className="min-h-[46px] hidden md:flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#5C3A16] hover:bg-[#472C10] text-[#FFFDF9] border border-[#B08942] dark:bg-[#CFA649] dark:hover:bg-[#DFB85C] dark:text-[#16120E] transition shrink-0 shadow-xs"
            >
              <Download className="w-4 h-4 text-[#FFFDF9] dark:text-[#16120E]" />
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
