import React, { useState, useEffect } from 'react';
import { StoreProvider } from './context/StoreContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sidebar } from './components/Sidebar';
import { MobileNav } from './components/MobileNav';
import { Dashboard } from './pages/Dashboard';
import { FocusMode } from './pages/FocusMode';
import { GoalsScreen } from './pages/Goals';
import { ReviewScreen } from './pages/Review';
import { WelcomeScreen } from './pages/Welcome';
import { LoginScreen } from './pages/Login';
import { ProfileSetup } from './pages/ProfileSetup';
import { Card } from './components/ui/Card';
import { ChatWidget } from './components/ChatWidget';

// Main Application Layout (Authenticated)
const AppLayout: React.FC = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [activeFocusTaskId, setActiveFocusTaskId] = useState<string | undefined>(undefined);

    useEffect(() => {
        if (user?.skippedOnboarding) {
            setActiveTab('focus');
        } else if (user?.onboardingCompleted) {
            setActiveTab('dashboard');
        }
    }, [user?.skippedOnboarding, user?.onboardingCompleted]);

    const handleStartFocus = (taskId?: string) => {
        setActiveFocusTaskId(taskId);
        setActiveTab('focus');
    };

    const renderContent = () => {
        switch (activeTab) {
        case 'dashboard':
            return <Dashboard onStartFocus={handleStartFocus} />;
        case 'focus':
            return <FocusMode taskId={activeFocusTaskId} onComplete={() => setActiveTab('dashboard')} />;
        case 'goals':
            return <GoalsScreen onStartFocus={handleStartFocus} />;
        case 'review':
            return <ReviewScreen />;
        case 'calendar':
            return (
            <div className="max-w-4xl mx-auto text-center py-20">
                <Card className="inline-block p-12 border-zinc-800">
                    <div className="mb-6 inline-flex p-4 rounded-full bg-zinc-900 border border-zinc-800">
                         <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" className="w-8 h-8 grayscale opacity-70" alt="G" />
                    </div>
                    <h2 className="text-xl font-bold text-white mb-2 uppercase tracking-wider">Secure Uplink Required</h2>
                    <p className="text-zinc-500 mb-8 max-w-sm mx-auto">Establish connection with external calendar feeds to synchronize battlefield maneuvers.</p>
                    <button className="bg-zinc-100 text-black px-8 py-3 rounded font-bold hover:bg-zinc-300 transition-colors uppercase tracking-wide text-sm">
                        Authenticate Google Calendar
                    </button>
                </Card>
            </div>
            );
        default:
            return <Dashboard onStartFocus={handleStartFocus} />;
        }
    };

    return (
        <div className="min-h-screen bg-black text-zinc-300 font-sans selection:bg-primary-500/30 overflow-hidden">
            <Sidebar activeTab={activeTab} onNavigate={setActiveTab} />
            <main className="lg:pl-64 transition-all duration-300">
                {/* Added pb-24 for mobile nav clearance */}
                <div className="p-4 lg:p-8 max-w-[1600px] mx-auto min-h-screen pb-24 lg:pb-8">
                    {renderContent()}
                </div>
            </main>
            <MobileNav activeTab={activeTab} onNavigate={setActiveTab} />
            <ChatWidget />
        </div>
    );
};

// Root Component dealing with Routing
const AppRoot: React.FC = () => {
    const { isAuthenticated, user } = useAuth();
    const [view, setView] = useState<'welcome' | 'login'>('welcome');

    if (!isAuthenticated) {
        if (view === 'welcome') return <WelcomeScreen onStart={() => setView('login')} />;
        if (view === 'login') return <LoginScreen />;
    }

    if (isAuthenticated && !user?.onboardingCompleted && !user?.skippedOnboarding) {
        return <ProfileSetup />;
    }

    return <AppLayout />;
};

const App = () => {
    return (
        <AuthProvider>
            <StoreProvider>
                <AppRoot />
            </StoreProvider>
        </AuthProvider>
    );
};

export default App;