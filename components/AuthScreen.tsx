import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';

interface AuthScreenProps {
  onLoginSuccess: (userData: any) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loginMethod, setLoginMethod] = useState<'password' | 'pin'>('password');
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validate PIN
    if (pin.length !== 6 || !/^\d+$/.test(pin)) {
      setError('PIN ต้องเป็นตัวเลข 6 หลัก');
      return;
    }
    if (pin !== confirmPin) {
      setError('PIN ไม่ตรงกัน');
      return;
    }
    if (!username.trim() || !password.trim()) {
      setError('กรุณากรอกข้อมูลให้ครบ');
      return;
    }

    setLoading(true);
    try {
      // Check duplicate username
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('username', username)
        .single();

      if (existingUser) {
        throw new Error('ชื่อผู้ใช้นี้ถูกใช้งานแล้ว กรุณาตั้งชื่ออื่น');
      }

      // Create user
      const { data, error: insertError } = await supabase
        .from('users')
        .insert([
          { 
            username, 
            password, 
            pin,
            data: null // เริ่มต้นไม่มีข้อมูล
          }
        ])
        .select()
        .single();

      if (insertError) throw insertError;

      // Auto login after register
      onLoginSuccess(data);

    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการสมัครสมาชิก');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate inputs locally first
      if (!username.trim()) throw new Error('กรุณากรอกชื่อผู้ใช้');
      if (loginMethod === 'password' && !password) throw new Error('กรุณากรอกรหัสผ่าน');
      if (loginMethod === 'pin' && !pin) throw new Error('กรุณากรอก PIN');

      const { data, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .single();

      if (fetchError || !data) {
        throw new Error('ไม่พบชื่อผู้ใช้');
      }

      if (loginMethod === 'password') {
        if (data.password !== password) {
          throw new Error('รหัสผ่านไม่ถูกต้อง');
        }
      } else {
        // Login with PIN
        if (data.pin !== pin) {
          throw new Error('PIN ไม่ถูกต้อง');
        }
      }

      // Success
      onLoginSuccess(data);

    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50 p-4">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border-2 border-blue-100">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">MeowRead</h2>
        <p className="text-center text-gray-500 mb-8">
          {mode === 'login' ? 'เข้าสู่ระบบเพื่อเลี้ยงแมวต่อ' : 'สมัครสมาชิกใหม่'}
        </p>

        <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-4">
          {/* Username Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อผู้ใช้ (Username)</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              placeholder="กรอกชื่อผู้ใช้"
            />
          </div>

          {/* Login Mode: Toggle Method */}
          {mode === 'login' && (
            <div className="flex bg-gray-100 p-1 rounded-xl mb-4">
              <button
                type="button"
                onClick={() => { setLoginMethod('password'); setError(''); }}
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${loginMethod === 'password' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
              >
                รหัสผ่าน
              </button>
              <button
                type="button"
                onClick={() => { setLoginMethod('pin'); setError(''); }}
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${loginMethod === 'pin' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
              >
                PIN 6 หลัก
              </button>
            </div>
          )}

          {/* Fields based on Mode and Method */}
          {mode === 'register' ? (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">รหัสผ่าน (Password)</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  placeholder="ตั้งรหัสผ่าน"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">PIN 6 หลัก</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-3 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-center tracking-widest"
                    placeholder="••••••"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ยืนยัน PIN</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-3 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-center tracking-widest"
                    placeholder="••••••"
                  />
                </div>
              </div>
            </>
          ) : (
            // Login Fields
            <>
              {loginMethod === 'password' ? (
                <div className="animate-fade-in">
                  <label className="block text-sm font-medium text-gray-700 mb-1">รหัสผ่าน (Password)</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    placeholder="กรอกรหัสผ่าน"
                  />
                </div>
              ) : (
                <div className="animate-fade-in">
                  <label className="block text-sm font-medium text-gray-700 mb-1">PIN 6 หลัก</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-center tracking-[1em] font-bold text-xl"
                    placeholder="••••••"
                  />
                </div>
              )}
            </>
          )}

          {error && <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-lg animate-pulse">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition-all active:scale-95 mt-4"
          >
            {loading ? 'กำลังโหลด...' : (mode === 'login' ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก')}
          </button>

          <div className="text-center mt-4">
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
                setUsername('');
                setPassword('');
                setPin('');
                setConfirmPin('');
              }}
              className="text-sm text-gray-500 hover:text-blue-600 underline"
            >
              {mode === 'login' ? 'ยังไม่มีบัญชี? สมัครสมาชิก' : 'มีบัญชีแล้ว? เข้าสู่ระบบ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AuthScreen;