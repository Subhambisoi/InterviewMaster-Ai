import React, { useState, useEffect, useRef } from "react";
import API from "../utils/api";
import { Sparkles, Mic, MicOff, ArrowRight, ArrowLeft, Send, CheckCircle2, ChevronRight, XCircle } from "lucide-react";

export default function Interviewer({ onNavigate }) {
    const [step, setStep] = useState(1); // 1: Setup, 2: Active, 3: Evaluating, 4: Results
    
    // Setup State
    const [setupForm, setSetupForm] = useState({ role: "", experienceLevel: "mid" });
    
    // Active State
    const [questions, setQuestions] = useState([]);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [answers, setAnswers] = useState(["", "", "", "", ""]);
    const [submitting, setSubmitting] = useState(false);
    
    // Voice Capture State
    const [isRecording, setIsRecording] = useState(false);
    const recognitionRef = useRef(null);
    const baseAnswerRef = useRef("");

    // Results State
    const [evaluationResult, setEvaluationResult] = useState(null);
    const [error, setError] = useState("");

    // Initialize Web Speech Recognition
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            const rec = new SpeechRecognition();
            rec.continuous = true;
            rec.interimResults = true;
            rec.lang = "en-US";

            rec.onresult = (event) => {
                let finalTranscript = "";
                let interimTranscript = "";

                for (let i = 0; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }

                const speechText = (finalTranscript + interimTranscript).trim();

                setAnswers(prev => {
                    const copy = [...prev];
                    const base = baseAnswerRef.current || "";
                    copy[currentIdx] = (base + (base && speechText ? " " : "") + speechText).trim();
                    return copy;
                });
            };

            rec.onerror = (e) => {
                console.error("Speech recognition error:", e.error);
                setIsRecording(false);
                if (e.error === "not-allowed" || e.error === "service-not-allowed") {
                    setError("Microphone permission was blocked. Please allow microphone access or type your answer manually.");
                } else if (e.error === "no-speech") {
                    setError("No speech was detected. Please try again.");
                } else {
                    setError("Voice input is unavailable right now. Please type your answer manually.");
                }
            };

            rec.onend = () => {
                setIsRecording(false);
            };

            recognitionRef.current = rec;
        } else {
            setError("Speech recognition is not supported in this browser. Please type your answers manually.");
        }

        return () => {
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.stop();
                } catch (e) {}
            }
        };
    }, [currentIdx]);

    const startRecording = () => {
        if (!recognitionRef.current) {
            setError("Speech recognition is not supported in this browser. Please type your answers.");
            return;
        }
        setError("");
        try {
            baseAnswerRef.current = answers[currentIdx] || "";
            recognitionRef.current.start();
            setIsRecording(true);
        } catch (e) {
            console.error(e);
            setError("Voice input could not start. Please verify microphone access and try again.");
        }
    };

    const stopRecording = () => {
        if (recognitionRef.current) {
            try {
                recognitionRef.current.stop();
                setIsRecording(false);
            } catch (e) {
                console.error(e);
            }
        }
    };

    // Handle setup triggers
    const handleStartInterview = async (e) => {
        e.preventDefault();
        if (!setupForm.role) return;
        setError("");
        setSubmitting(true);

        try {
            const res = await API.post("/ai/generate-questions", {
                role: setupForm.role,
                experienceLevel: setupForm.experienceLevel
            });
            setQuestions(res.data.questions);
            setAnswers(["", "", "", "", ""]);
            setCurrentIdx(0);
            setStep(2);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to generate interview questions. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    // Submit Answers for Evaluation
    const handleSubmitInterview = async () => {
        setError("");
        setSubmitting(true);
        setStep(3); // Go to loader page while evaluating

        const QAs = questions.map((q, idx) => ({
            questionText: q,
            userAnswer: answers[idx]
        }));

        try {
            const res = await API.post("/ai/submit-interview", {
                role: setupForm.role,
                experienceLevel: setupForm.experienceLevel,
                QAs
            });
            setEvaluationResult(res.data.interview);
            setStep(4);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to evaluate your interview answers. Please try again.");
            setStep(2);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0d0e12] text-gray-100 font-sans pb-16 relative">
            <div className="absolute top-1/4 left-1/4 -translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-purple-500/5 rounded-full blur-[128px] pointer-events-none"></div>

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
                        Mock Interview <span className="text-purple-400">Simulator</span>
                    </span>
                </div>
            </header>

            <main className="max-w-3xl mx-auto px-6 mt-12 relative z-10">
                
                {/* STEP 1: SETUP */}
                {step === 1 && (
                    <div className="p-8 rounded-2xl border border-gray-900 bg-gray-950/60 backdrop-blur-md shadow-2xl">
                        <div className="flex items-center gap-2.5 mb-6">
                            <div className="w-10 h-10 rounded-lg bg-purple-500/15 text-purple-400 flex items-center justify-center">
                                <Sparkles className="w-5 h-5 animate-pulse" />
                            </div>
                            <h2 className="text-2xl font-bold">Configure Your Mock Interview</h2>
                        </div>
                        
                        <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                            Our Generative AI agent will act as a hiring manager. Enter your targeted career role and expertise level to generate 5 tailored technical & organizational questions.
                        </p>

                        {error && (
                            <div className="p-3.5 mb-5 rounded-xl border border-red-500/20 bg-red-500/10 text-red-300 text-xs flex items-center gap-2">
                                <XCircle className="w-4 h-4 flex-shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={handleStartInterview} className="space-y-6">
                            <div>
                                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Target Job Role</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Senior Frontend Architect, Data Engineer, Python Developer"
                                    value={setupForm.role}
                                    onChange={(e) => setSetupForm({ ...setupForm, role: e.target.value })}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-900 bg-gray-950 text-sm focus:outline-none focus:border-purple-500 transition"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Experience level</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {["junior", "mid", "senior"].map((lvl) => (
                                        <button
                                            key={lvl}
                                            type="button"
                                            onClick={() => setSetupForm({ ...setupForm, experienceLevel: lvl })}
                                            className={`py-3.5 rounded-xl text-xs font-semibold uppercase tracking-wider border capitalize transition cursor-pointer ${
                                                setupForm.experienceLevel === lvl 
                                                    ? "bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-600/15" 
                                                    : "bg-gray-950 border-gray-900 text-gray-400 hover:border-gray-800"
                                            }`}
                                        >
                                            {lvl}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold transition text-sm cursor-pointer shadow-lg shadow-purple-600/20 flex items-center justify-center gap-2"
                            >
                                {submitting ? (
                                    <>
                                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                        Generating Questions...
                                    </>
                                ) : (
                                    <>
                                        Generate Custom Interview
                                        <ArrowRight className="w-4.5 h-4.5" />
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                )}

                {/* STEP 2: ACTIVE INTERVIEW */}
                {step === 2 && questions.length > 0 && (
                    <div className="space-y-6">
                        {/* Progress Header */}
                        <div className="flex justify-between items-center text-xs text-gray-400 bg-gray-950/40 p-4 rounded-xl border border-gray-900/60">
                            <span>Role: <strong className="text-white capitalize">{setupForm.role} ({setupForm.experienceLevel})</strong></span>
                            <span>Question <strong>{currentIdx + 1}</strong> of <strong>{questions.length}</strong></span>
                        </div>

                        {/* Speech active bubble */}
                        {isRecording && (
                            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-300 rounded-xl text-[11px] flex items-center gap-2 animate-pulse">
                                <span className="w-2.5 h-2.5 bg-red-500 rounded-full"></span>
                                Speech recognition is actively listening... Speak clearly and your voice will transcribe below.
                            </div>
                        )}

                        {/* Card */}
                        <div className="p-8 rounded-2xl border border-gray-900 bg-gray-950/60 backdrop-blur-md shadow-2xl relative">
                            <span className="absolute top-6 left-6 text-purple-400 font-extrabold text-sm uppercase tracking-widest">Question {currentIdx + 1}</span>
                            
                            <h3 className="text-lg md:text-xl font-bold text-white mt-5 mb-8 leading-relaxed">
                                {questions[currentIdx]}
                            </h3>

                            <div>
                                <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-2.5">Your response</label>
                                <textarea
                                    rows="6"
                                    value={answers[currentIdx]}
                                    onChange={(e) => {
                                        const copy = [...answers];
                                        copy[currentIdx] = e.target.value;
                                        setAnswers(copy);
                                    }}
                                    placeholder="Type your structured answer here, or click standard Mic button to dictate..."
                                    className="w-full px-4 py-3 rounded-xl border border-gray-900 bg-gray-950 text-sm focus:outline-none focus:border-purple-500 transition resize-none leading-relaxed"
                                ></textarea>
                            </div>

                            {/* Voice Button Row */}
                            <div className="flex justify-between items-center mt-5">
                                <button
                                    onClick={isRecording ? stopRecording : startRecording}
                                    className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition cursor-pointer select-none ${
                                        isRecording 
                                            ? "bg-red-600 border-red-500 text-white shadow-lg shadow-red-500/25" 
                                            : "bg-gray-900 border-gray-800 text-gray-300 hover:text-white"
                                    }`}
                                >
                                    {isRecording ? (
                                        <>
                                            <MicOff className="w-4 h-4" /> Stop Recording
                                        </>
                                    ) : (
                                        <>
                                            <Mic className="w-4 h-4" /> Start Speaking
                                        </>
                                    )}
                                </button>

                                <div className="text-[10px] text-gray-500">Continuous audio logging enabled</div>
                            </div>
                        </div>

                        {/* Navigation Footer */}
                        <div className="flex justify-between items-center">
                            <button
                                onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                                disabled={currentIdx === 0}
                                className="px-5 py-3.5 rounded-xl border border-gray-900 bg-gray-950/40 hover:bg-gray-900 text-xs font-semibold text-gray-300 hover:text-white transition cursor-pointer disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1.5"
                            >
                                <ArrowLeft className="w-4.5 h-4.5" /> Previous
                            </button>

                            {currentIdx < questions.length - 1 ? (
                                <button
                                    onClick={() => setCurrentIdx(prev => Math.min(questions.length - 1, prev + 1))}
                                    className="px-6 py-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-semibold transition text-white shadow-lg cursor-pointer flex items-center gap-1.5"
                                >
                                    Next Question <ChevronRight className="w-4.5 h-4.5" />
                                </button>
                            ) : (
                                <button
                                    onClick={handleSubmitInterview}
                                    className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-xs font-semibold transition text-white shadow-lg cursor-pointer flex items-center gap-1.5"
                                >
                                    Finish & Submit <Send className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* STEP 3: LOADING EVALUATION */}
                {step === 3 && (
                    <div className="p-12 rounded-2xl border border-gray-900 bg-gray-950/60 text-center flex flex-col items-center justify-center shadow-2xl py-20">
                        <div className="w-16 h-16 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center animate-spin mb-6">
                            <Sparkles className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Analyzing Performance</h3>
                        <p className="text-gray-400 text-sm max-w-sm leading-relaxed">
                            Google Gemini is evaluating your grammar, vocabulary, technical specifications, and key structural points for all 5 answers...
                        </p>
                    </div>
                )}

                {/* STEP 4: RESULTS */}
                {step === 4 && evaluationResult && (
                    <div className="space-y-6">
                        
                        {/* Score Banner Card */}
                        <div className="p-8 rounded-2xl border border-gray-900 bg-gradient-to-br from-purple-500/10 via-transparent to-transparent flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl relative">
                            <div>
                                <span className="text-xs font-semibold text-purple-400 uppercase tracking-widest">Mock Assessment Result</span>
                                <h2 className="text-2xl font-bold mt-1.5 capitalize">{setupForm.role}</h2>
                                <p className="text-gray-400 text-xs mt-1">Evaluated on {new Date(evaluationResult.createdAt).toLocaleDateString()}</p>
                            </div>
                            
                            {/* Score Display (Circle UI) */}
                            <div className="flex-shrink-0 flex items-center justify-center relative w-24 h-24 rounded-full border-4 border-purple-500/10">
                                <div className="absolute inset-0 rounded-full border-4 border-t-purple-500 animate-spin opacity-20"></div>
                                <span className="text-2xl font-extrabold text-white">{evaluationResult.finalScore}<span className="text-xs font-semibold text-purple-400">%</span></span>
                            </div>
                        </div>

                        {/* Overall Feedback Card */}
                        <div className="p-6 rounded-2xl border border-gray-900 bg-gray-950/40">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3.5 flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-purple-400" /> Executive Summary
                            </h3>
                            <p className="text-gray-200 text-sm leading-relaxed">{evaluationResult.overallFeedback}</p>
                        </div>

                        {/* Assessment Metrics & Suggestions Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-950/40 p-6 rounded-2xl border border-gray-900 select-none">
                            <div>
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Assessment Metrics</h3>
                                <div className="space-y-4">
                                    <div>
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="text-gray-300">Communication Quality</span>
                                            <span className="font-bold text-purple-400">{evaluationResult.communicationScore || 70}%</span>
                                        </div>
                                        <div className="w-full bg-gray-950 rounded-full h-2 overflow-hidden border border-gray-900">
                                            <div className="bg-gradient-to-r from-purple-650 to-indigo-650 h-2 rounded-full" style={{ width: `${evaluationResult.communicationScore || 70}%` }}></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="text-gray-300">Confidence Level</span>
                                            <span className="font-bold text-indigo-400">{evaluationResult.confidenceScore || 70}%</span>
                                        </div>
                                        <div className="w-full bg-gray-950 rounded-full h-2 overflow-hidden border border-gray-900">
                                            <div className="bg-gradient-to-r from-indigo-650 to-blue-650 h-2 rounded-full" style={{ width: `${evaluationResult.confidenceScore || 70}%` }}></div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t md:border-t-0 md:border-l border-gray-900/60 pt-4 md:pt-0 md:pl-6">
                                <h3 className="text-xs font-bold text-red-400 uppercase tracking-widest mb-3">Areas to Improve</h3>
                                {evaluationResult.areasToImprove && evaluationResult.areasToImprove.length > 0 ? (
                                    <ul className="list-disc pl-4 space-y-1.5 text-gray-300 text-xs">
                                        {evaluationResult.areasToImprove.map((pts, i) => (
                                            <li key={i}>{pts}</li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-gray-500 text-xs italic">No major points of improvement found.</p>
                                )}
                            </div>
                        </div>

                        {/* Detailed question logs */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-widest pl-2">Answers Breakdown</h3>
                            
                            {evaluationResult.questions.map((q, idx) => (
                                <div key={idx} className="p-6 rounded-2xl border border-gray-900 bg-gray-950/40 relative">
                                    <span className="absolute top-6 right-6 text-xs px-2.5 py-1 rounded bg-purple-500/10 text-purple-300">Score: {q.score}</span>
                                    
                                    <strong className="block text-[10px] text-purple-400 uppercase tracking-widest mb-1.5">Question {idx+1}</strong>
                                    <h4 className="text-sm font-bold text-white mb-4 pr-16">{q.questionText}</h4>

                                    <div className="space-y-3.5 border-t border-gray-900/60 pt-4 mt-4">
                                        <div>
                                            <span className="block text-[10px] text-gray-500 uppercase tracking-widest mb-1">Your Answer</span>
                                            <p className="text-gray-300 text-xs italic bg-gray-950/30 p-3 rounded-lg border border-gray-900/40 leading-relaxed font-mono">
                                                "{q.userAnswer || "No answer provided."}"
                                            </p>
                                        </div>

                                        <div>
                                            <span className="block text-[10px] text-gray-500 uppercase tracking-widest mb-1">AI Critique & Notes</span>
                                            <p className="text-gray-200 text-xs leading-relaxed">{q.feedback}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Finish Action */}
                        <button
                            onClick={() => onNavigate("dashboard")}
                            className="w-full py-4 rounded-xl bg-gray-900 hover:bg-gray-800 text-sm font-semibold transition text-white border border-gray-800 shadow-md cursor-pointer text-center"
                        >
                            Return to Dashboard
                        </button>

                    </div>
                )}

            </main>
        </div>
    );
}
