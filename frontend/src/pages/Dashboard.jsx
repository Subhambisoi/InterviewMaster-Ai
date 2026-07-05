import React, { useState, useEffect } from "react";
import API from "../utils/api";
import { Sparkles, Play, FileText, BarChart3, LogOut, ChevronDown, ChevronUp, Calendar, AlertCircle } from "lucide-react";

export default function Dashboard({ user, onLogout, onNavigate, onUserUpdate }) {
    const [history, setHistory] = useState({ interviews: [], resumes: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [expandedInterview, setExpandedInterview] = useState(null);
    const [expandedResume, setExpandedResume] = useState(null);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await API.get("/ai/history");
                setHistory(res.data);
            } catch (err) {
                console.error(err);
                setError("Failed to load dashboard history. Please refresh the page.");
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    // Calculate aggregated metrics
    const interviewsCount = history.interviews.length;
    const resumesCount = history.resumes.length;
    
    const avgInterviewScore = interviewsCount > 0 
        ? Math.round(history.interviews.reduce((acc, curr) => acc + curr.finalScore, 0) / interviewsCount)
        : 0;

    const avgAtsScore = resumesCount > 0 
        ? Math.round(history.resumes.reduce((acc, curr) => acc + curr.atsScore, 0) / resumesCount)
        : 0;

    const handleLogoutClick = async () => {
        // Clear token from localStorage & cookie will be cleared by browser/session if supported
        localStorage.removeItem("token");
        onLogout();
    };

    const handleAvatarChange = async (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const formData = new FormData();
            formData.append("avatar", file);
            try {
                const res = await API.put("/auth/profile-photo", formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
                if (onUserUpdate) {
                    const updatedUser = { ...user, profilePhoto: res.data.profilePhoto };
                    onUserUpdate(updatedUser);
                }
            } catch (err) {
                console.error("Failed to upload avatar", err);
                alert("Failed to update profile picture. Please try again.");
            }
        }
    };

    return (
        <div className="min-h-screen bg-[#0d0e12] text-gray-100 font-sans pb-16">
            
            {/* Nav Header */}
            <header className="border-b border-gray-950 bg-gray-950/60 backdrop-blur-md sticky top-0 z-20">
                <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-600/30">
                            <Sparkles className="w-4.5 h-4.5 text-white" />
                        </div>
                        <span className="font-bold tracking-tight text-lg">
                            Interview<span className="text-purple-400">Master AI</span>
                        </span>
                    </div>

                    <div className="flex items-center gap-5">
                        <div className="relative group cursor-pointer flex-shrink-0">
                            {user?.profilePhoto ? (
                                <img 
                                    src={user.profilePhoto} 
                                    alt="Avatar" 
                                    className="w-9 h-9 rounded-full object-cover border border-purple-500/40 hover:border-purple-400 transition" 
                                />
                            ) : (
                                <div className="w-9 h-9 rounded-full bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-xs font-semibold text-purple-400 capitalize hover:bg-purple-500/20 transition">
                                    {user?.username?.charAt(0) || "U"}
                                </div>
                            )}
                            <label htmlFor="avatar-file-input" className="absolute inset-0 rounded-full cursor-pointer bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition duration-200">
                                <span className="text-[9px] text-white font-bold uppercase tracking-wider">Edit</span>
                            </label>
                            <input 
                                type="file" 
                                id="avatar-file-input" 
                                accept="image/*" 
                                onChange={handleAvatarChange} 
                                className="hidden" 
                            />
                        </div>

                        <span className="text-sm text-gray-300">
                            Hello, <span className="font-semibold text-white">{user?.username}</span>
                        </span>
                        <button
                            onClick={handleLogoutClick}
                            className="p-2 rounded-xl text-gray-400 hover:text-red-400 bg-gray-900/50 hover:bg-gray-900 border border-gray-900/50 transition cursor-pointer"
                            title="Sign Out"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </header>

            {/* Dashboard Container */}
            <main className="max-w-6xl mx-auto px-6 mt-10">
                
                {/* Greeting & Header */}
                <div className="mb-10">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                        Command Center
                    </h1>
                    <p className="text-gray-400 text-sm mt-1">Select a module or review your previous preparations below.</p>
                </div>

                {/* Score Stats Section */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-10">
                    <div className="p-6 rounded-2xl border border-gray-900 bg-gray-950/40 flex flex-col justify-between">
                        <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Interviews Taken</span>
                        <span className="text-3xl font-extrabold mt-3 text-white">{interviewsCount}</span>
                    </div>
                    
                    <div className="p-6 rounded-2xl border border-gray-900 bg-gray-950/40 flex flex-col justify-between">
                        <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Avg Interview Score</span>
                        <span className="text-3xl font-extrabold mt-3 text-purple-400">{avgInterviewScore}%</span>
                    </div>

                    <div className="p-6 rounded-2xl border border-gray-900 bg-gray-950/40 flex flex-col justify-between">
                        <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Resumes Scanned</span>
                        <span className="text-3xl font-extrabold mt-3 text-white">{resumesCount}</span>
                    </div>

                    <div className="p-6 rounded-2xl border border-gray-900 bg-gray-950/40 flex flex-col justify-between">
                        <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Avg ATS Match</span>
                        <span className="text-3xl font-extrabold mt-3 text-indigo-400">{avgAtsScore}%</span>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                    <div className="p-8 rounded-2xl border border-gray-900 bg-gradient-to-br from-purple-500/5 via-transparent to-transparent hover:border-purple-500/30 transition duration-300 flex flex-col justify-between h-56 relative group">
                        <div className="absolute top-6 right-6 w-12 h-12 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center group-hover:scale-110 transition">
                            <Play className="w-5 h-5 fill-current" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold mb-2">Mock Interview Simulator</h3>
                            <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
                                Generate customized role questions, submit spoken/text answers, and get assessed instantly.
                            </p>
                        </div>
                        <button
                            onClick={() => onNavigate("interviewer")}
                            className="self-start px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-sm font-semibold transition text-white hover:shadow-lg hover:shadow-purple-600/20 cursor-pointer"
                        >
                            Start Simulator
                        </button>
                    </div>

                    <div className="p-8 rounded-2xl border border-gray-900 bg-gradient-to-br from-indigo-500/5 via-transparent to-transparent hover:border-indigo-500/30 transition duration-300 flex flex-col justify-between h-56 relative group">
                        <div className="absolute top-6 right-6 w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center group-hover:scale-110 transition">
                            <FileText className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold mb-2">ATS Resume Scanner</h3>
                            <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
                                Scrapes and grades resumes for keywords and format, recommending missing skills for particular descriptions.
                            </p>
                        </div>
                        <button
                            onClick={() => onNavigate("ats")}
                            className="self-start px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold transition text-white hover:shadow-lg hover:shadow-indigo-600/20 cursor-pointer"
                        >
                            Scan Resume
                        </button>
                    </div>
                </div>

                {/* Loading / Error state */}
                {loading && (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                        <span className="w-8 h-8 border-2 border-purple-500/20 border-t-purple-500 rounded-full animate-spin mb-3"></span>
                        <p className="text-sm">Fetching history...</p>
                    </div>
                )}

                {error && (
                    <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/10 flex items-center gap-3 text-red-300 text-xs shadow-md">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {/* History Lists */}
                {!loading && !error && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        
                        {/* Interview History */}
                        <div>
                            <h3 className="text-lg font-bold mb-5 flex items-center gap-2 border-b border-gray-900 pb-3">
                                <BarChart3 className="w-5 h-5 text-purple-400" />
                                Interview Sessions
                            </h3>
                            {history.interviews.length === 0 ? (
                                <p className="text-gray-500 text-sm italic py-4">No evaluations yet. Start one above!</p>
                            ) : (
                                <div className="space-y-4">
                                    {history.interviews.map((item) => {
                                        const isExpanded = expandedInterview === item._id;
                                        return (
                                            <div key={item._id} className="border border-gray-900 bg-gray-950/20 rounded-xl overflow-hidden shadow-inner transition hover:border-gray-800">
                                                <div 
                                                    onClick={() => setExpandedInterview(isExpanded ? null : item._id)}
                                                    className="p-4 flex justify-between items-center cursor-pointer select-none"
                                                >
                                                    <div>
                                                        <h4 className="font-bold text-sm text-gray-100">{item.role}</h4>
                                                        <p className="text-xs text-gray-400 flex items-center gap-1.5 mt-1 capitalize">
                                                            <Calendar className="w-3.5 h-3.5" />
                                                            {item.experienceLevel} • {new Date(item.createdAt).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <span className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold ${item.finalScore >= 80 ? "bg-green-500/15 text-green-400" : item.finalScore >= 50 ? "bg-yellow-500/15 text-yellow-400" : "bg-red-500/15 text-red-400"}`}>
                                                            Score: {item.finalScore}%
                                                        </span>
                                                        {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                                                    </div>
                                                </div>

                                                {isExpanded && (
                                                    <div className="px-4 pb-5 border-t border-gray-900/60 bg-gray-950/40 text-xs space-y-4 pt-4">
                                                        <div className="grid grid-cols-2 gap-4 bg-gray-950/60 p-3.5 rounded-xl border border-gray-900/80 mb-2">
                                                            <div>
                                                                <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Communication Score</span>
                                                                <div className="flex items-center gap-2 mt-1">
                                                                    <div className="flex-1 bg-gray-900 rounded-full h-1.5 overflow-hidden">
                                                                        <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${item.communicationScore || 70}%` }}></div>
                                                                    </div>
                                                                    <span className="font-bold text-indigo-400 text-xs">{item.communicationScore || 70}%</span>
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Confidence Rating</span>
                                                                <div className="flex items-center gap-2 mt-1">
                                                                    <div className="flex-1 bg-gray-900 rounded-full h-1.5 overflow-hidden">
                                                                        <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: `${item.confidenceScore || 70}%` }}></div>
                                                                    </div>
                                                                    <span className="font-bold text-purple-400 text-xs">{item.confidenceScore || 70}%</span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {item.areasToImprove && item.areasToImprove.length > 0 && (
                                                            <div className="p-3.5 bg-red-500/5 rounded-xl border border-red-500/10">
                                                                <strong className="block text-red-400 uppercase tracking-wider text-[9px] mb-2 font-bold">Key Areas to Improve</strong>
                                                                <ul className="list-disc pl-4 space-y-1 text-gray-300 text-xs">
                                                                    {item.areasToImprove.map((pts, i) => (
                                                                        <li key={i}>{pts}</li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        )}

                                                        <div>
                                                            <strong className="block text-gray-400 uppercase tracking-widest text-[9px] mb-1">Overall Feedback</strong>
                                                            <p className="text-gray-200 leading-relaxed text-sm">{item.overallFeedback}</p>
                                                        </div>
                                                        <div className="space-y-3">
                                                            <strong className="block text-gray-400 uppercase tracking-widest text-[9px] mb-1">Detailed Log ({item.questions.length} questions)</strong>
                                                            {item.questions.map((q, idx) => (
                                                                <div key={idx} className="p-3 bg-gray-900/30 rounded-lg border border-gray-900/40">
                                                                    <p className="font-semibold text-gray-200 mb-1.5">Q: {q.questionText}</p>
                                                                    <p className="text-purple-300 italic mb-2">A: "{q.userAnswer || "No answer provided"}"</p>
                                                                    <div className="flex items-center justify-between text-[11px] text-gray-400 border-t border-gray-900/40 pt-1.5">
                                                                        <span>{q.feedback}</span>
                                                                        <span className="font-bold text-gray-300 flex-shrink-0 ml-2">Score: {q.score}</span>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Resume Scan History */}
                        <div>
                            <h3 className="text-lg font-bold mb-5 flex items-center gap-2 border-b border-gray-900 pb-3">
                                <FileText className="w-5 h-5 text-indigo-400" />
                                ATS Scans
                            </h3>
                            {history.resumes.length === 0 ? (
                                <p className="text-gray-500 text-sm italic py-4">No scans yet. Grade your resume above!</p>
                            ) : (
                                <div className="space-y-4">
                                    {history.resumes.map((item) => {
                                        const isExpanded = expandedResume === item._id;
                                        return (
                                            <div key={item._id} className="border border-gray-900 bg-gray-950/20 rounded-xl overflow-hidden shadow-inner transition hover:border-gray-800">
                                                <div 
                                                    onClick={() => setExpandedResume(isExpanded ? null : item._id)}
                                                    className="p-4 flex justify-between items-center cursor-pointer select-none"
                                                >
                                                    <div>
                                                        <h4 className="font-bold text-sm text-gray-100 max-w-[200px] truncate" title={item.filename}>{item.filename || "Resume Scan"}</h4>
                                                        <p className="text-xs text-gray-400 flex items-center gap-1.5 mt-1">
                                                            <Calendar className="w-3.5 h-3.5" />
                                                            {new Date(item.createdAt).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <span className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold ${item.atsScore >= 75 ? "bg-green-500/15 text-green-400" : item.atsScore >= 50 ? "bg-yellow-500/15 text-yellow-400" : "bg-red-500/15 text-red-400"}`}>
                                                            Match: {item.atsScore}%
                                                        </span>
                                                        {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                                                    </div>
                                                </div>

                                                {isExpanded && (
                                                    <div className="px-4 pb-5 border-t border-gray-900/60 bg-gray-950/40 text-xs space-y-4 pt-4">
                                                        <div>
                                                            <strong className="block text-gray-400 uppercase tracking-widest text-[9px] mb-1">Target Job Description</strong>
                                                            <p className="text-gray-300 italic truncate max-w-lg mb-1">{item.jobDescription}</p>
                                                        </div>
                                                        <div>
                                                            <strong className="block text-gray-400 uppercase tracking-widest text-[9px] mb-1">ATS Recommendation</strong>
                                                            <p className="text-gray-200 leading-relaxed text-sm">{item.feedback}</p>
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-4">
                                                            <div>
                                                                <strong className="block text-green-400 uppercase tracking-widest text-[9px] mb-1.5">Matched Keywords</strong>
                                                                {item.matchedKeywords.length === 0 ? (
                                                                    <p className="text-gray-500 mt-1 italic">None found</p>
                                                                ) : (
                                                                    <div className="flex flex-wrap gap-1.5">
                                                                        {item.matchedKeywords.map((kw, i) => (
                                                                            <span key={i} className="px-2 py-0.5 rounded bg-green-500/10 text-green-400 border border-green-500/10">{kw}</span>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div>
                                                                <strong className="block text-red-400 uppercase tracking-widest text-[9px] mb-1.5">Missing Keywords</strong>
                                                                {item.missingKeywords.length === 0 ? (
                                                                    <p className="text-gray-500 mt-1 italic">None missing</p>
                                                                ) : (
                                                                    <div className="flex flex-wrap gap-1.5">
                                                                        {item.missingKeywords.map((kw, i) => (
                                                                            <span key={i} className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/10">{kw}</span>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                    </div>
                )}

            </main>
        </div>
    );
}
