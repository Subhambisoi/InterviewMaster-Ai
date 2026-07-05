import React, { useState, useEffect } from "react";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Interviewer from "./pages/Interviewer";
import ATSAnalyzer from "./pages/ATSAnalyzer";
import "./App.css";

function App() {
    const [page, setPage] = useState("landing");
    const [user, setUser] = useState(null);

    // Restore user session on mount
    useEffect(() => {
        const savedUser = localStorage.getItem("user");
        const token = localStorage.getItem("token");
        if (savedUser && token) {
            try {
                setUser(JSON.parse(savedUser));
                setPage("dashboard");
            } catch (e) {
                console.error("Failed to parse saved user", e);
                localStorage.removeItem("user");
                localStorage.removeItem("token");
                setPage("landing");
            }
        } else {
            setPage("landing");
        }
    }, []);

    const handleAuthSuccess = (userData) => {
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));
        setPage("dashboard");
    };

    const handleLogout = () => {
        setUser(null);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        setPage("landing");
    };

    const handleNavigate = (targetPage) => {
        setPage(targetPage);
    };

    const handleUserUpdate = (updatedUser) => {
        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
    };

    // Simple state-based router
    switch (page) {
        case "landing":
            return <Landing onNavigate={handleNavigate} />;
        
        case "auth":
            return <Auth onAuthSuccess={handleAuthSuccess} onNavigate={handleNavigate} />;
        
        case "dashboard":
            return (
                <Dashboard 
                    user={user} 
                    onLogout={handleLogout} 
                    onNavigate={handleNavigate} 
                    onUserUpdate={handleUserUpdate}
                />
            );
        
        case "interviewer":
            return <Interviewer user={user} onNavigate={handleNavigate} />;
        
        case "ats":
            return <ATSAnalyzer user={user} onNavigate={handleNavigate} />;
        
        default:
            return <Landing onNavigate={handleNavigate} />;
    }
}

export default App;
