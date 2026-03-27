import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { Loader2, TrendingUp } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useEffect, useState } from "react";
import Header from "./components/Header";
import ProfileSetup from "./components/ProfileSetup";
import Sidebar, { type Page } from "./components/Sidebar";
import Accounting from "./components/pages/Accounting";
import AdminPanel from "./components/pages/AdminPanel";
import Attendance from "./components/pages/Attendance";
import Dashboard from "./components/pages/Dashboard";
import DsaPartners from "./components/pages/DsaPartners";
import HrEmployees from "./components/pages/HrEmployees";
import InvoiceGenerator from "./components/pages/InvoiceGenerator";
import LoanManagement from "./components/pages/LoanManagement";
import { useActor } from "./hooks/useActor";
import { useCompanyLogo } from "./hooks/useCompanyLogo";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useCallerUserProfile } from "./hooks/useQueries";
import { useTheme } from "./hooks/useTheme";

const SEED_KEY = "fintech_crm_seeded_v2";

function useSeeder() {
  const { actor, isFetching } = useActor();

  useEffect(() => {
    if (!actor || isFetching) return;
    if (localStorage.getItem(SEED_KEY)) return;

    const seed = async () => {
      try {
        await Promise.all([
          actor.createLoanApplication("Rajesh Kumar", 500000),
          actor.createLoanApplication("Anita Desai", 250000),
          actor.createLoanApplication("Suresh Mehta", 750000),
          actor.addDsaPartner("Priya Finance Corp", "+91 98765 43210"),
          actor.addDsaPartner("Sharma Associates", "+91 87654 32109"),
          actor.addDsaPartner("Kapoor Credit Solutions", "+91 76543 21098"),
          actor.addEmployee("Priya Sharma", "Loan Officer"),
          actor.addEmployee("Arjun Patel", "Credit Analyst"),
          actor.addEmployee("Kavya Nair", "HR Manager"),
          actor.createInvoice("Mehta Industries", 75000),
          actor.createInvoice("Gupta Tech Solutions", 120000),
          actor.createInvoice("Joshi Enterprises", 45000),
        ]);
        localStorage.setItem(SEED_KEY, "true");
      } catch (err) {
        console.warn("Seeding failed:", err);
      }
    };

    seed();
  }, [actor, isFetching]);
}

function LoginScreen() {
  const { login, loginStatus } = useInternetIdentity();
  const { logo } = useCompanyLogo();

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background: "linear-gradient(135deg, #0B1F33 0%, #1E3A57 100%)",
      }}
    >
      <div className="bg-card rounded-2xl shadow-2xl p-8 sm:p-10 w-full max-w-md text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-5 overflow-hidden">
          {logo ? (
            <img
              src={logo}
              alt="Company logo"
              className="w-full h-full object-cover"
            />
          ) : (
            <TrendingUp size={28} className="text-white" />
          )}
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-1">
          Uparjanam Solutions
        </h1>
        <p className="text-muted-foreground text-sm mb-8">
          Enterprise Loan & Finance Management Suite
        </p>
        <Button
          data-ocid="login.primary_button"
          size="lg"
          className="w-full"
          onClick={() => login()}
          disabled={loginStatus === "logging-in"}
        >
          {loginStatus === "logging-in" ? (
            <>
              <Loader2 size={16} className="animate-spin mr-2" /> Connecting...
            </>
          ) : (
            "Sign In to Continue"
          )}
        </Button>
        <p className="text-xs text-muted-foreground mt-4">
          Secured by Internet Identity
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;

  // Apply persisted theme on every load
  useTheme();

  const {
    data: userProfile,
    isLoading: profileLoading,
    isFetched: profileFetched,
  } = useCallerUserProfile();

  useSeeder();

  const showProfileSetup =
    isAuthenticated &&
    !profileLoading &&
    profileFetched &&
    userProfile === null;
  const userName = userProfile?.name ?? "";

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={32} className="animate-spin text-primary" />
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <LoginScreen />
        <Toaster position="top-right" />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar
        currentPage={currentPage}
        onNavigate={(page) => {
          setCurrentPage(page);
          setSidebarOpen(false);
        }}
        userName={userName}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className="flex-1 md:ml-[240px] flex flex-col min-h-screen">
        <Header
          currentPage={currentPage}
          userName={userName}
          setSidebarOpen={setSidebarOpen}
        />

        <main className="flex-1 pt-16">
          <div className="p-4 sm:p-6">
            <AnimatePresence mode="wait">
              {currentPage === "dashboard" && <Dashboard key="dashboard" />}
              {currentPage === "loans" && <LoanManagement key="loans" />}
              {currentPage === "dsa-partners" && (
                <DsaPartners key="dsa-partners" />
              )}
              {currentPage === "hr-employees" && (
                <HrEmployees key="hr-employees" />
              )}
              {currentPage === "attendance" && <Attendance key="attendance" />}
              {currentPage === "invoices" && (
                <InvoiceGenerator key="invoices" />
              )}
              {currentPage === "accounting" && <Accounting key="accounting" />}
              {currentPage === "admin-panel" && (
                <AdminPanel key="admin-panel" />
              )}
            </AnimatePresence>
          </div>
        </main>

        <footer className="px-6 py-4 border-t border-border">
          <p className="text-xs text-muted-foreground text-center">
            © {new Date().getFullYear()}. Built with ❤️ using uparjanam
          </p>
        </footer>
      </div>

      <ProfileSetup open={showProfileSetup} />
      <Toaster position="top-right" />
    </div>
  );
}
