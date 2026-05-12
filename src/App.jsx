import { Toaster } from "@/components/ui/toaster"
import { Toaster as Sonner } from "sonner"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';

import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import Customers from './pages/Customers';
import Bookings from './pages/Bookings';
import BookingCalendar from './pages/BookingCalendar';
import Messages from './pages/Messages';
import AIAgent from './pages/AIAgent';
import AIEmployee from './pages/AIEmployee';
import ActivityLog from './pages/ActivityLog';

import VoiceCalls from './pages/VoiceCalls';
import Automation from './pages/Automation';
import CustomerMemoryPage from './pages/CustomerMemoryPage';
import RevenueAnalytics from './pages/RevenueAnalytics';
import Settings from './pages/Settings';
import EmbedLeadForm from './pages/EmbedLeadForm';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center animate-pulse">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>
          </div>
          <p className="text-sm text-muted-foreground">Loading NexusAI...</p>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') return <UserNotRegisteredError />;
    else if (authError.type === 'auth_required') { navigateToLogin(); return null; }
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/ai-employee" element={<AIEmployee />} />
        <Route path="/activity-log" element={<ActivityLog />} />
        <Route path="/ai-agent" element={<AIAgent />} />
        <Route path="/leads" element={<Leads />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/booking-calendar" element={<BookingCalendar />} />
        <Route path="/voice-calls" element={<VoiceCalls />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/automation" element={<Automation />} />
        <Route path="/memory" element={<CustomerMemoryPage />} />
        <Route path="/analytics" element={<RevenueAnalytics />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="/embed/lead-form" element={<EmbedLeadForm />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
        <Sonner richColors position="top-right" />
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;