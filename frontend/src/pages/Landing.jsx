import React from "react";
import { Sparkles, Terminal, Activity, CheckCircle, ArrowRight } from "lucide-react";

export default function Landing({ onNavigate }) {
    return (
        <div className="min-h-screen bg-[#0d0e12] text-gray-100 flex flex-col items-center justify-between font-sans overflow-x-hidden selection:bg-purple-500 selection:text-white">
            {/* Ambient Background Circles */}
            <div className="absolute top-1/4 left-1/4 -translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-purple-500/10 rounded-full blur-[128px] pointer-events-none"></div>
            <div className="absolute bottom-1/4 right-1/4 translate-y-1/2 translate-x-1/2 w-[450px] h-[450px] bg-blue-500/10 rounded-full blur-[160px] pointer-events-none"></div>

            {/* Header */}
            <header className="w-full max-w-7xl px-6 py-5 flex justify-between items-center z-10">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-600/30">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                        Interview<span className="text-purple-400">Master AI</span>
                    </span>
                </div>
                <button
                    onClick={() => onNavigate("auth")}
                    className="px-5 py-2.5 rounded-xl border border-gray-800 bg-gray-950/60 hover:bg-gray-900 text-sm font-medium hover:text-white transition duration-200 backdrop-blur-md cursor-pointer"
                >
                    Get Started
                </button>
            </header>

            {/* Hero Section */}
            <main className="w-full max-w-5xl px-6 py-16 flex flex-col items-center text-center z-10 flex-grow justify-center">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-purple-500/20 bg-purple-500/5 text-purple-300 text-xs font-semibold uppercase tracking-wider mb-8 backdrop-blur-sm animate-pulse">
                    <Sparkles className="w-3.5 h-3.5" /> Empowering Career Growth
                </div>
                
                <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6 bg-gradient-to-b from-white via-gray-200 to-gray-500 bg-clip-text text-transparent">
                    Crush Your Next Interview <br />
                    With GenAI & ATS Scoring
                </h1>
                
                <p className="text-gray-400 text-lg md:text-xl max-w-2xl mb-10 leading-relaxed">
                    Generate tailored questions, practice mock interviews in real-time with continuous feedback, and optimize your resume to beat the Applicant Tracking System.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full max-w-md mb-20">
                    <button
                        onClick={() => onNavigate("auth")}
                        className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold transition shadow-lg shadow-purple-600/20 cursor-pointer flex items-center justify-center gap-2 group"
                    >
                        Prepare Now
                        <ArrowRight className="w-4 h-4 transition duration-200 group-hover:translate-x-1" />
                    </button>
                    <a
                        href="#features"
                        className="w-full sm:w-auto px-8 py-4 rounded-xl border border-gray-800 bg-gray-950/40 hover:bg-gray-900/60 hover:text-white transition text-gray-300 font-medium cursor-pointer"
                    >
                        Explore Features
                    </a>
                </div>

                {/* Features Grid */}
                <div id="features" className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left pt-10 border-t border-gray-900">
                    <div className="p-6 rounded-2xl border border-gray-900 bg-gray-950/40 backdrop-blur-sm hover:border-purple-500/35 transition duration-300 group">
                        <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 mb-5 group-hover:bg-purple-500/20 transition">
                            <Terminal className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold mb-2 text-white">Custom Question Gen</h3>
                        <p className="text-gray-400 text-sm leading-relaxed">
                            Generate targeted questions fitting the job role and experience level. No more generic prompts.
                        </p>
                    </div>

                    <div className="p-6 rounded-2xl border border-gray-900 bg-gray-950/40 backdrop-blur-sm hover:border-indigo-500/35 transition duration-300 group">
                        <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-5 group-hover:bg-indigo-500/20 transition">
                            <Activity className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold mb-2 text-white">Live Mock Interview</h3>
                        <p className="text-gray-400 text-sm leading-relaxed">
                            Answer questions one by one. Our simulator scores your response and gives concrete improvements.
                        </p>
                    </div>

                    <div className="p-6 rounded-2xl border border-gray-900 bg-gray-950/40 backdrop-blur-sm hover:border-blue-500/35 transition duration-300 group">
                        <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 mb-5 group-hover:bg-blue-500/20 transition">
                            <CheckCircle className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold mb-2 text-white">ATS Resume Optimization</h3>
                        <p className="text-gray-400 text-sm leading-relaxed">
                            Upload your resume against a job description. Scan matching score, key updates, and missing skills.
                        </p>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="w-full py-8 text-center text-xs text-gray-500 border-t border-gray-950">
                <p>&copy; {new Date().getFullYear()} InterviewMaster AI. Powered by Google Gemini. All rights reserved.</p>
            </footer>
        </div>
    );
}
