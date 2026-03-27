'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Smartphone, Mail, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface VerificationModalProps {
    username: string;
    contact: string;
    onVerified: () => void;
    onClose: () => void;
}

export default function VerificationModal({
    username,
    contact,
    onVerified,
    onClose
}: VerificationModalProps) {
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [resending, setResending] = useState(false);

    const isEmail = contact.includes('@');

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        if (otp.length !== 6) {
            setError('Please enter the 6-digit code.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/auth/verify-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, otp }),
            });

            const data = await res.json();
            if (data.success) {
                onVerified();
            } else {
                setError(data.error || 'Invalid code. Please try again.');
            }
        } catch {
            setError('Verification failed. Check your connection.');
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setResending(true);
        setError('');
        try {
            const res = await fetch('/api/auth/resend-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username }),
            });
            const data = await res.json();
            if (data.success) {
                setError('A new code has been sent!');
            } else {
                setError('Failed to resend code.');
            }
        } catch {
            setError('Failed to resend code.');
        } finally {
            setResending(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                className="w-full max-w-md"
            >
                <Card className="p-8 shadow-2xl border-0 overflow-hidden relative">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

                    <div className="flex flex-col items-center text-center space-y-6">
                        <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                            {isEmail ? <Mail className="w-8 h-8" /> : <Smartphone className="w-8 h-8" />}
                        </div>

                        <div className="space-y-2">
                            <h2 className="text-2xl font-bold text-gray-900">Verify your identity</h2>
                            <p className="text-gray-500 max-w-[280px] mx-auto">
                                We've sent a 6-digit verification code to
                                <span className="block font-semibold text-gray-900 truncate">{contact}</span>
                            </p>
                        </div>

                        <form onSubmit={handleVerify} className="w-full space-y-6">
                            <div className="space-y-4">
                                <input
                                    type="text"
                                    maxLength={6}
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                    placeholder="000000"
                                    className="w-full text-center text-4xl tracking-[1em] font-mono py-4 rounded-xl border-2 border-gray-100 focus:border-indigo-500 focus:ring-0 transition-all placeholder:text-gray-200"
                                    autoFocus
                                />

                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className={`flex items-center gap-2 text-sm p-3 rounded-lg ${error.includes('sent') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'
                                            }`}
                                    >
                                        <AlertCircle className="w-4 h-4 shrink-0" />
                                        <p>{error}</p>
                                    </motion.div>
                                )}
                            </div>

                            <div className="space-y-3">
                                <Button
                                    disabled={loading || otp.length !== 6}
                                    className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-200"
                                >
                                    {loading ? (
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <>
                                            <span>Verify Account</span>
                                            <ArrowRight className="w-4 h-4 ml-2" />
                                        </>
                                    )}
                                </Button>

                                <button
                                    type="button"
                                    onClick={handleResend}
                                    disabled={resending}
                                    className="text-sm font-medium text-gray-500 hover:text-indigo-600 transition-colors py-2"
                                >
                                    {resending ? 'Sending...' : "Didn't receive a code? Resend"}
                                </button>
                            </div>
                        </form>
                    </div>
                </Card>
            </motion.div>
        </div>
    );
}
