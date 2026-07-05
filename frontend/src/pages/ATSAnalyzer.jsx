import React, { useState } from "react";
import API from "../utils/api";
import { Sparkles, FileText, Upload, CheckCircle2, AlertCircle, AlertTriangle, ArrowRight, RefreshCw } from "lucide-react";

export default function ATSAnalyzer({ onNavigate }) {
    const [jobDescription, setJobDescription] = useState("");
    const [resumeFile, setResumeFile] = useState(null);
    const [resumeText, setResumeText] = useState("");
    
    // UI state
    const [isDragging, setIsDragging] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [results, setResults] = useState(null);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setResumeFile(e.target.files[0]);
            setResumeText(""); // Prioritize file upload
            setError("");
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setResumeFile(e.dataTransfer.files[0]);
            setResumeText("");
            setError("");
        }
    };

    const handleScan = async (e) => {
        e.preventDefault();
        if (!jobDescription.trim()) {
            setError("Please enter a target Job Description.");
            return;
        }
        if (!resumeFile && !resumeText.trim()) {
            setError("Please upload your Resume file or paste your resume details as text.");
            return;
        }

        setError("");
        setLoading(true);

        const formData = new FormData();
        formData.append("jobDescription", jobDescription);
        
        if (resumeFile) {
            formData.append("resume", resumeFile);
        } else {
            formData.append("resumeText", resumeText);
        }

        try {
            // Note: Since this is multipart/form-data, Axios automatically formats it.
            const res = await API.post("/ai/analyze-resume", formData, {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            });
            setResults(res.data.analysis);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Failed to analyze resume. Please review requirements and try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0d0e12] text-gray-100 font-sans pb-16 relative">
            <div className="absolute top-1/4 left-1/4 -translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-500/5 rounded-full blur-[128px] pointer-events-none"></div>

            {/* Nav Header */}
            <header className="border-b border-gray-950 bg-gray-950/60 backdrop-blur-md sticky top-0 z-20">
                <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                    <button
                        onClick={() => onNavigate("dashboard")}
                        className="text-sm text-gray-400 hover:text-white transition flex items-center gap-1.5 cursor-pointer"
                    >
                        &larr; Back to Dashboard
                    </button>
                    <span className="font-bold tracking-tight text-sm">
                        ATS Resume <span className="text-indigo-400">Scanner</span>
                    </span>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-6 mt-12 relative z-10">
                
                {/* SCANNER GRID */}
                {!results && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        
                        {/* Job Description Paste Column */}
                        <div className="p-7 rounded-2xl border border-gray-900 bg-gray-950/60 backdrop-blur-md shadow-2xl flex flex-col justify-between">
                            <div>
                                <h3 className="text-lg font-bold mb-1 flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-indigo-400" /> Target Job Details
                                </h3>
                                <p className="text-gray-400 text-xs mb-6">Paste description of the job you are targeting.</p>
                                
                                <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-2">Job Description</label>
                                <textarea
                                    rows="12"
                                    value={jobDescription}
                                    onChange={(e) => setJobDescription(e.target.value)}
                                    placeholder="Paste job description keywords, stack requirements, experience listings here..."
                                    className="w-full px-4 py-3 rounded-xl border border-gray-900 bg-gray-950 text-sm focus:outline-none focus:border-indigo-500 transition resize-none leading-relaxed h-[320px]"
                                ></textarea>
                            </div>
                        </div>

                        {/* Resume upload Column */}
                        <div className="p-7 rounded-2xl border border-gray-900 bg-gray-950/60 backdrop-blur-md shadow-2xl flex flex-col justify-between">
                            <div>
                                <h3 className="text-lg font-bold mb-1 flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-indigo-400" /> Upload Professional CV
                                </h3>
                                <p className="text-gray-400 text-xs mb-6">Submit PDF/DOCX document, or paste CV block text.</p>

                                {/* Drag/Drop File Box */}
                                <div 
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onDrop={handleDrop}
                                    className={`relative border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-8 transition cursor-pointer text-center h-[180px] mb-5 select-none ${
                                        isDragging 
                                            ? "border-indigo-500 bg-indigo-500/5 text-white" 
                                            : "border-gray-900 hover:border-gray-800 text-gray-400 bg-gray-950/30"
                                    }`}
                                >
                                    <Upload className={`w-10 h-10 mb-3.5 transition ${isDragging ? "text-indigo-400 scale-110" : "text-gray-600"}`} />
                                    
                                    {resumeFile ? (
                                        <div className="text-indigo-300 font-semibold text-xs truncate max-w-[240px]">
                                            Selected: {resumeFile.name}
                                        </div>
                                    ) : (
                                        <>
                                            <span className="text-xs font-semibold text-gray-300">Drag resume file here or click to browse</span>
                                            <span className="text-[10px] text-gray-500 mt-1">Supports PDF, DOCX, & TXT (max 5MB)</span>
                                        </>
                                    )}
                                    <input 
                                        type="file"
                                        accept=".pdf,.docx,.doc,.txt"
                                        onChange={handleFileChange}
                                        className="hidden"
                                        id="hidden-file-input"
                                    />
                                    {/* Link overlay */}
                                    <label htmlFor="hidden-file-input" className="absolute inset-0 cursor-pointer"></label>
                                </div>

                                <div className="text-center text-xs text-gray-500 mb-5 uppercase tracking-widest font-bold">OR</div>

                                {/* Plain Text Resume box */}
                                <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-2">Resume Plain Text</label>
                                <textarea
                                    rows="4"
                                    value={resumeText}
                                    onChange={(e) => {
                                        setResumeText(e.target.value);
                                        setResumeFile(null); // Clear file upload
                                    }}
                                    placeholder="Paste CV text copy instead..."
                                    className="w-full px-4 py-3 rounded-xl border border-gray-900 bg-gray-950 text-xs focus:outline-none focus:border-indigo-500 transition resize-none leading-relaxed h-[96px]"
                                ></textarea>
                            </div>

                            {/* Trigger buttons */}
                            <div className="mt-6 flex flex-col gap-3">
                                {error && (
                                    <div className="p-3 rounded-xl border border-red-500/20 bg-red-500/10 text-red-300 text-xs flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                        <span>{error}</span>
                                    </div>
                                )}
                                
                                <button
                                    onClick={handleScan}
                                    disabled={loading}
                                    className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold transition text-sm cursor-pointer shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2"
                                >
                                    {loading ? (
                                        <>
                                            <span className="w-4.5 h-4.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                            Scanning Resume Compatibility...
                                        </>
                                    ) : (
                                        <>
                                            Evaluate Optimization
                                            <ArrowRight className="w-4.5 h-4.5" />
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                    </div>
                )}

                {/* RESULTS SHEET */}
                {results && (
                    <div className="space-y-6">
                        
                        {/* Grade and Progress Dashboard */}
                        <div className="p-8 rounded-2xl border border-gray-900 bg-gradient-to-br from-indigo-500/10 via-transparent to-transparent flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl">
                            <div>
                                <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">ATS Audit Report</span>
                                <h2 className="text-2xl font-bold mt-1.5 truncate max-w-md" title={results.filename}>{results.filename || "Resume Document"}</h2>
                                <p className="text-gray-400 text-xs mt-1">Processed on {new Date(results.createdAt).toLocaleDateString()}</p>
                            </div>

                            {/* Circle Score graphics */}
                            <div className="flex-shrink-0 flex items-center justify-center relative w-24 h-24 rounded-full border-4 border-indigo-500/10">
                                <div className="absolute inset-0 rounded-full border-4 border-t-indigo-500 animate-spin opacity-20"></div>
                                <span className="text-2xl font-extrabold text-white">{results.atsScore}<span className="text-xs font-semibold text-indigo-400">%</span></span>
                            </div>
                        </div>

                        {/* Recommendation Advice */}
                        <div className="p-6 rounded-2xl border border-gray-900 bg-gray-950/40">
                            <h3 className="text-xs font-bold text-gray-450 uppercase tracking-widest mb-3.5 flex items-center gap-2">
                                <AlertTriangle className="w-4.5 h-4.5 text-indigo-450" /> Optimisation Strategy
                            </h3>
                            <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-line">{results.feedback}</p>
                        </div>

                        {/* Keyword list match-grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            
                            {/* Matched list */}
                            <div className="p-6 rounded-2xl border border-gray-900 bg-gray-950/40">
                                <h4 className="text-xs font-bold text-green-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4" /> Matched Skills & Keywords ({results.matchedKeywords.length})
                                </h4>
                                {results.matchedKeywords.length === 0 ? (
                                    <p className="text-gray-500 text-xs italic">No matching keywords discovered in description scan.</p>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {results.matchedKeywords.map((kw, i) => (
                                            <span key={i} className="px-3 py-1.5 rounded-xl bg-green-500/10 text-green-400 border border-green-500/10 text-xs font-medium">{kw}</span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Missing list */}
                            <div className="p-6 rounded-2xl border border-gray-900 bg-gray-950/40">
                                <h4 className="text-xs font-bold text-red-405 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4 text-red-450" /> Missing ATS Keywords ({results.missingKeywords.length})
                                </h4>
                                {results.missingKeywords.length === 0 ? (
                                    <p className="text-gray-500 text-xs italic">All vital keywords matching this spec were set!</p>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {results.missingKeywords.map((kw, i) => (
                                            <span key={i} className="px-3 py-1.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/10 text-xs font-medium">{kw}</span>
                                        ))}
                                    </div>
                                )}
                            </div>

                        </div>

                        {/* Actions */}
                        <div className="flex gap-4">
                            <button
                                onClick={() => setResults(null)}
                                className="flex-1 py-4 rounded-xl border border-gray-900 bg-gray-950 hover:bg-gray-900 text-sm font-semibold transition text-gray-300 hover:text-white cursor-pointer flex items-center justify-center gap-2"
                            >
                                <RefreshCw className="w-4 h-4" /> Scan Another Resume
                            </button>
                            
                            <button
                                onClick={() => onNavigate("dashboard")}
                                className="flex-1 py-4 rounded-xl bg-gray-900 hover:bg-gray-800 text-sm font-semibold transition text-white border border-gray-800 shadow-md cursor-pointer text-center"
                            >
                                Return to Dashboard
                            </button>
                        </div>

                    </div>
                )}

            </main>
        </div>
    );
}
