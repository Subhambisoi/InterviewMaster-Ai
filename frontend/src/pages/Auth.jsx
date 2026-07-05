import React, { useState } from "react";
import API from "../utils/api";
import { Sparkles, User, Mail, Lock, LogIn, Briefcase, AlertCircle } from "lucide-react";

export default function Auth({ onAuthSuccess, onNavigate }) {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: ""
    });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        const endpoint = isLogin ? "/auth/login" : "/auth/register";
        const payload = isLogin 
            ? { email: formData.email, password: formData.password } // or username
            : formData;

        try {
            const res = await API.post(endpoint, payload);
            
            // Store token in localStorage in addition to cookies (for header backup)
            if (res.data.token) {
                localStorage.setItem("token", res.data.token);
            }
            
            onAuthSuccess(res.data.user);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Something went wrong. Please check your credentials.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0d0e12] text-gray-100 flex flex-col justify-center items-center px-4 relative font-sans overflow-x-hidden">
            {/* Background elements */}
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none"></div>

            {/* Back to Home Button */}
            <button 
                onClick={() => onNavigate("landing")}
                className="absolute top-6 left-6 text-gray-400 hover:text-white transition text-sm cursor-pointer"
            >
                &larr; Back to Home
            </button>

            {/* Card wrapper */}
            <div className="w-full max-w-md p-8 rounded-2xl border border-gray-900 bg-gray-950/60 backdrop-blur-md shadow-2xl relative z-10">
                
                {/* Logo Area */}
                <div className="flex flex-col items-center mb-8">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-600/30 mb-3">
                        <Sparkles className="w-6 h-6 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight">
                        {isLogin ? "Welcome Back" : "Create Account"}
                    </h2>
                    <p className="text-gray-400 text-xs mt-1">
                        {isLogin ? "Practice mock interviews & scan resumes" : "Get started with InterviewMaster AI"}
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    {error && (
                        <div className="p-3.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 text-xs flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {!isLogin && (
                        <div>
                            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Username</label>
                            <div className="relative">
                                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input
                                    type="text"
                                    name="username"
                                    required
                                    value={formData.username}
                                    onChange={handleChange}
                                    placeholder="Enter your username"
                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-900 bg-gray-950 text-sm focus:outline-none focus:border-purple-500 transition"
                                />
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Email Address</label>
                        <div className="relative">
                            <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                            <input
                                type="email"
                                name="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="name@domain.com"
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-900 bg-gray-950 text-sm focus:outline-none focus:border-purple-500 transition"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Password</label>
                        <div className="relative">
                            <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                            <input
                                type="password"
                                name="password"
                                required
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-900 bg-gray-950 text-sm focus:outline-none focus:border-purple-500 transition"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold transition shadow-lg shadow-purple-600/20 text-sm cursor-pointer flex items-center justify-center gap-2 active:scale-[0.98]"
                    >
                        {loading ? (
                            <span className="w-4.5 h-4.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        ) : (
                            <>
                                {isLogin ? "Sign In" : "Sign Up"}
                                <LogIn className="w-4 h-4" />
                            </>
                        )}
                    </button>
                </form>

                {/* Switcher */}
                <div className="mt-8 text-center text-xs text-gray-500 border-t border-gray-900 pt-6">
                    {isLogin ? "New to our platform?" : "Already have an account?"} {" "}
                    <button
                        type="button"
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setError("");
                        }}
                        className="text-purple-400 hover:text-purple-300 font-semibold cursor-pointer underline hover:no-underline"
                    >
                        {isLogin ? "Create an account" : "Log in here"}
                    </button>
                </div>

            </div>
        </div>
    );
}
