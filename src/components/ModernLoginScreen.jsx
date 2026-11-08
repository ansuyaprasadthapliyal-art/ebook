import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';

export default function ModernLoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Authenticating with:', { email, password });
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-black overflow-hidden p-4 sm:p-6 lg:p-8">
      {/* 1. Global Background Video & Frosted Dim Overlay */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <video
          className="w-full h-full object-cover scale-105"
          autoPlay
          loop
          muted
          playsInline
          src="https://cdn.midjourney.com/video/71048e88-d8e6-470e-88ef-555c01eacb12/0.mp4"
        />
        <div className="absolute inset-0 bg-black/10 backdrop-blur-sm" />
      </div>

      {/* 2. Main Center Card */}
      <div className="relative z-10 w-full max-w-[1040px] min-h-[650px] bg-white border border-gray-200/80 rounded-[2.5rem] shadow-[0_25px_70px_rgba(0,0,0,0.45)] overflow-hidden flex flex-col md:flex-row my-auto">
        
        {/* 3. Left Side: Video Mask Area (45% Width) */}
        <div className="w-full md:w-[45%] min-h-[280px] md:min-h-full bg-[#0c0c0e] rounded-[2rem] m-2.5 overflow-hidden relative flex-shrink-0">
          <video
            className="absolute inset-0 w-full h-full object-cover"
            autoPlay
            loop
            muted
            playsInline
            src="https://cdn.midjourney.com/video/71048e88-d8e6-470e-88ef-555c01eacb12/0.mp4"
          />
          {/* Library Sanctuary Background Overlay Image (Kept as instructed) */}
          <img
            src="login-library-sanctuary.jpg"
            alt="Sanctuary"
            className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
          <div className="absolute bottom-6 left-6 right-6 z-10 text-white">
            <div className="flex items-center gap-2 mb-1.5">
              <img src="logo-seal.png" alt="Seal" className="w-6 h-6 object-contain" />
              <span className="font-bold text-sm tracking-wide text-amber-200">Liréa Books</span>
            </div>
            <p className="text-xs text-gray-300 font-serif italic">
              "A curated digital sanctuary for discerning readers."
            </p>
          </div>
        </div>

        {/* 4. Right Side: Form Area (55% Width) */}
        <div className="w-full md:w-[55%] p-8 sm:p-12 lg:p-14 flex flex-col justify-between relative bg-white overflow-hidden">
          {/* Decorative Blurred Sunset Gradient Circle */}
          <div className="absolute -top-12 -left-12 w-64 h-64 rounded-full blur-[80px] bg-gradient-to-br from-[#FF512F] to-[#F09819] opacity-20 pointer-events-none z-0" />

          {/* Form Content */}
          <div className="relative z-10 w-full">
            <div className="text-center mb-8">
              <h2 className="text-[40px] font-semibold text-gray-900 tracking-tight leading-tight mb-2">
                {isSignUp ? 'Create an account' : 'Welcome back'}
              </h2>
              <p className="text-sm text-gray-500 font-normal">
                {isSignUp ? 'Sign up and explore the literary sanctuary' : 'Sign in to your account'}
              </p>
            </div>

            {/* Social Button: Continue with Google */}
            <div className="mb-5">
              <button
                type="button"
                className="w-full flex items-center justify-between bg-gray-50 hover:bg-gray-100/80 border border-gray-200 hover:border-gray-300 rounded-[1.25rem] p-4 text-gray-800 transition-all duration-200 group shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5" viewBox="0 0 48 48">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  </svg>
                  <span className="text-sm font-semibold text-gray-800">Continue with Google</span>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-gray-800 transition-colors duration-200" />
              </button>
            </div>

            {/* Divider */}
            <div className="relative flex py-2 items-center mb-5">
              <div className="flex-grow border-t border-gray-200" />
              <span className="flex-shrink mx-4 text-xs uppercase tracking-wider text-gray-400 font-semibold">
                Or continue with email
              </span>
              <div className="flex-grow border-t border-gray-200" />
            </div>

            {/* Email Form & Conic Button */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Input Group with Circular Rotating Conic Button */}
              <div className="bg-gray-50 focus-within:bg-white border border-gray-200 focus-within:border-gray-900 rounded-[1.25rem] p-2 pl-4 flex items-center justify-between transition-all duration-200 shadow-sm">
                <div className="flex-1 mr-2">
                  <label htmlFor="user-email" className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5">
                    Email
                  </label>
                  <input
                    id="user-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    className="w-full bg-transparent text-gray-900 placeholder-gray-400 text-sm font-medium outline-none"
                  />
                </div>

                {/* Submit Button (Circular 52x52px with Rotating Conic-Gradient & Glowing Blur) */}
                <div className="conic-border-btn-wrap group">
                  <div className="conic-glow" />
                  <div className="conic-border-ring">
                    <button
                      type="submit"
                      aria-label="Submit"
                      className="conic-inner-btn"
                    >
                      <ArrowRight className="w-5 h-5 text-white transition-transform duration-200 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Password Field */}
              <div className="bg-gray-50 focus-within:bg-white border border-gray-200 focus-within:border-gray-900 rounded-[1.25rem] p-3 px-4 transition-all duration-200 shadow-sm flex items-center justify-between">
                <div className="flex-1 mr-2">
                  <label htmlFor="user-password" className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5">
                    Password
                  </label>
                  <input
                    id="user-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••••••"
                    required
                    className="w-full bg-transparent text-gray-900 placeholder-gray-400 text-sm font-medium outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-gray-800 p-1.5 transition-colors"
                  aria-label="Toggle password"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </form>
          </div>

          {/* 4. Footer: Don't have an account? Sign up with Sunset Gradient Text */}
          <div className="relative z-10 text-center pt-6 mt-4 border-t border-gray-100 flex items-center justify-center gap-1.5 text-sm">
            <span className="text-gray-500 font-normal">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}
            </span>
            <button
              type="button"
              onClick={() => setIsSignUp(!isSignUp)}
              className="sunset-gradient-text hover:opacity-90 font-bold transition-opacity outline-none cursor-pointer"
            >
              {isSignUp ? 'Sign in' : 'Sign up'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
