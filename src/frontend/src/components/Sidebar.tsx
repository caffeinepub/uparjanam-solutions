import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  BookOpen,
  CalendarCheck,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Moon,
  Receipt,
  Settings,
  Shield,
  Sun,
  TrendingUp,
  Upload,
  Users,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useCompanyLogo } from "../hooks/useCompanyLogo";
import {
  type AccentColor,
  type SidebarGradient,
  type ThemeMode,
  getSidebarGradientCSS,
  useTheme,
} from "../hooks/useTheme";

export type Page =
  | "dashboard"
  | "loans"
  | "dsa-partners"
  | "hr-employees"
  | "attendance"
  | "invoices"
  | "accounting"
  | "admin-panel";

const navItems: { id: Page; label: string; icon: React.ReactNode }[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
  { id: "loans", label: "Loan Management", icon: <FileText size={18} /> },
  { id: "dsa-partners", label: "DSA Partners", icon: <TrendingUp size={18} /> },
  { id: "hr-employees", label: "HR & Employees", icon: <Users size={18} /> },
  { id: "attendance", label: "Attendance", icon: <CalendarCheck size={18} /> },
  { id: "invoices", label: "Invoice Generator", icon: <Receipt size={18} /> },
  { id: "accounting", label: "Accounting", icon: <BookOpen size={18} /> },
  { id: "admin-panel", label: "Admin Panel", icon: <Shield size={18} /> },
];

const accentOptions: { id: AccentColor; hex: string; label: string }[] = [
  { id: "blue", hex: "#3B82F6", label: "Blue" },
  { id: "indigo", hex: "#6366F1", label: "Indigo" },
  { id: "violet", hex: "#8B5CF6", label: "Violet" },
  { id: "emerald", hex: "#10B981", label: "Emerald" },
  { id: "amber", hex: "#F59E0B", label: "Amber" },
  { id: "rose", hex: "#F43F5E", label: "Rose" },
  { id: "cyan", hex: "#06B6D4", label: "Cyan" },
  { id: "teal", hex: "#14B8A6", label: "Teal" },
  { id: "orange", hex: "#F97316", label: "Orange" },
  { id: "pink", hex: "#EC4899", label: "Pink" },
];

const sidebarGradientOptions: {
  id: SidebarGradient;
  label: string;
  gradient: string;
}[] = [
  {
    id: "navy",
    label: "Navy",
    gradient: "linear-gradient(180deg, #0B1F33 0%, #142C45 50%, #1E3A57 100%)",
  },
  {
    id: "forest",
    label: "Forest",
    gradient: "linear-gradient(180deg, #0D2818 0%, #1A4731 50%, #1E5C3E 100%)",
  },
  {
    id: "purple",
    label: "Purple",
    gradient: "linear-gradient(180deg, #1A0B2E 0%, #2D1B5E 50%, #3D2475 100%)",
  },
  {
    id: "charcoal",
    label: "Charcoal",
    gradient: "linear-gradient(180deg, #1A1A1A 0%, #2D2D2D 50%, #3D3D3D 100%)",
  },
  {
    id: "ocean",
    label: "Ocean",
    gradient: "linear-gradient(180deg, #0A2447 0%, #0E3A6B 50%, #1565C0 100%)",
  },
];

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  userName: string;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

function SettingsDialog({
  open,
  onClose,
  userName,
}: { open: boolean; onClose: () => void; userName: string }) {
  const { logo, setLogo } = useCompanyLogo();
  const {
    accent,
    mode,
    setAccent,
    setMode,
    sidebarGradient,
    setSidebarGradient,
  } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setLogo(dataUrl);
      toast.success("Logo updated");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleRemoveLogo = () => {
    setLogo(null);
    toast.success("Logo removed");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <DialogContent className="max-w-md" data-ocid="settings.dialog">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 py-2">
          {/* Company Branding */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Company Branding
            </h3>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl border border-border bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
                {logo ? (
                  <img
                    src={logo}
                    alt="Company logo"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                    <TrendingUp size={18} className="text-white" />
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  data-ocid="settings.logo.upload_button"
                  onChange={handleFileChange}
                />
                <Button
                  variant="outline"
                  size="sm"
                  data-ocid="settings.logo.primary_button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2"
                >
                  <Upload size={14} />
                  {logo ? "Change Logo" : "Upload Logo"}
                </Button>
                {logo && (
                  <Button
                    variant="ghost"
                    size="sm"
                    data-ocid="settings.logo.delete_button"
                    onClick={handleRemoveLogo}
                    className="flex items-center gap-2 text-destructive hover:text-destructive"
                  >
                    <X size={14} />
                    Remove Logo
                  </Button>
                )}
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Recommended: square image, PNG or JPG, at least 128×128px.
            </p>
          </div>

          <div className="border-t border-border" />

          {/* Theme & Colors */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Theme &amp; Colors
            </h3>
            <div className="space-y-4">
              {/* Mode toggle */}
              <div className="flex items-center justify-between">
                <Label className="text-sm">Mode</Label>
                <div className="flex rounded-lg overflow-hidden border border-border">
                  <button
                    type="button"
                    data-ocid="settings.theme.light.toggle"
                    onClick={() => setMode("light" as ThemeMode)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${
                      mode === "light"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    <Sun size={12} />
                    Light
                  </button>
                  <button
                    type="button"
                    data-ocid="settings.theme.dark.toggle"
                    onClick={() => setMode("dark" as ThemeMode)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${
                      mode === "dark"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    <Moon size={12} />
                    Dark
                  </button>
                </div>
              </div>

              {/* Accent color swatches */}
              <div>
                <Label className="text-sm mb-2 block">Accent Color</Label>
                <div className="flex items-center flex-wrap gap-2">
                  {accentOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      title={opt.label}
                      data-ocid={`settings.accent.${opt.id}.toggle`}
                      onClick={() => setAccent(opt.id)}
                      style={{ backgroundColor: opt.hex }}
                      className={`w-7 h-7 rounded-full transition-all ${
                        accent === opt.id
                          ? "ring-2 ring-offset-2 ring-offset-background ring-foreground scale-110"
                          : "hover:scale-105 opacity-80 hover:opacity-100"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Sidebar gradient */}
              <div>
                <Label className="text-sm mb-2 block">Sidebar Theme</Label>
                <div className="flex items-center gap-2 flex-wrap">
                  {sidebarGradientOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      title={opt.label}
                      data-ocid={`settings.sidebar.${opt.id}.toggle`}
                      onClick={() => setSidebarGradient(opt.id)}
                      style={{ background: opt.gradient }}
                      className={`w-10 h-6 rounded transition-all flex-shrink-0 ${
                        sidebarGradient === opt.id
                          ? "ring-2 ring-offset-2 ring-offset-background ring-foreground scale-110"
                          : "hover:scale-105 opacity-80 hover:opacity-100"
                      }`}
                    >
                      <span className="sr-only">{opt.label}</span>
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">
                  {
                    sidebarGradientOptions.find((o) => o.id === sidebarGradient)
                      ?.label
                  }{" "}
                  theme active
                </p>
              </div>

              <p className="text-xs text-muted-foreground">
                Changes apply instantly across the app.
              </p>
            </div>
          </div>

          <div className="border-t border-border" />

          {/* App Settings */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">
              App Settings
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm">Language</Label>
                  <p className="text-xs text-muted-foreground">
                    Display language
                  </p>
                </div>
                <span className="text-xs bg-muted px-2 py-1 rounded-md text-muted-foreground">
                  English
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-border" />

          {/* Account */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Account
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-semibold">
                  {userName ? userName[0].toUpperCase() : "U"}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {userName || "User"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Logged in via Internet Identity
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                data-ocid="settings.change_name.button"
                onClick={() => toast.info("Feature coming soon")}
              >
                Change Name
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function SupportDialog({
  open,
  onClose,
}: { open: boolean; onClose: () => void }) {
  const [issue, setIssue] = useState("");

  const handleSend = () => {
    toast.success("Message sent! We'll get back to you soon.");
    setIssue("");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <DialogContent className="max-w-md" data-ocid="support.dialog">
        <DialogHeader>
          <DialogTitle>Contact Support</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground w-12">Email</span>
              <span className="text-sm text-foreground font-medium">
                info@uparjanam.com
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground w-12">Phone</span>
              <span className="text-sm text-foreground font-medium">
                9403892329
              </span>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="support-issue">Describe your issue</Label>
            <Textarea
              id="support-issue"
              data-ocid="support.textarea"
              placeholder="Please describe your issue in detail..."
              className="min-h-[100px] resize-none"
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
            />
          </div>
          <Button
            className="w-full"
            data-ocid="support.submit_button"
            onClick={handleSend}
          >
            Send Message
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function NavContent({
  currentPage,
  onNavigate,
  userName,
  onSettingsOpen,
  onSupportOpen,
  logo,
}: {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  userName: string;
  onSettingsOpen: () => void;
  onSupportOpen: () => void;
  logo: string | null;
}) {
  return (
    <>
      {/* Brand */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10">
        <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0">
          {logo ? (
            <img
              src={logo}
              alt="Company logo"
              className="w-8 h-8 object-cover"
            />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <TrendingUp size={16} className="text-white" />
            </div>
          )}
        </div>
        <div>
          <div className="text-white font-bold text-sm leading-tight">
            UPARJANAM
          </div>
          <div className="text-white/50 text-xs">Solutions Suite</div>
        </div>
      </div>

      {/* User avatar panel */}
      <div className="px-4 py-4 border-b border-white/10">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-white/5">
          <div className="w-8 h-8 rounded-full bg-primary/80 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
            {userName ? userName[0].toUpperCase() : "U"}
          </div>
          <div className="min-w-0">
            <div className="text-white text-sm font-medium truncate">
              {userName || "User"}
            </div>
            <div className="text-white/50 text-xs">Active</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => (
          <button
            type="button"
            key={item.id}
            data-ocid={`nav.${item.id}.link`}
            onClick={() => onNavigate(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-left ${
              currentPage === item.id
                ? "bg-white/15 text-white shadow-sm"
                : "text-white/70 hover:text-white hover:bg-white/8"
            }`}
          >
            <span
              className={
                currentPage === item.id ? "text-white" : "text-white/60"
              }
            >
              {item.icon}
            </span>
            {item.label}
          </button>
        ))}
      </nav>

      {/* Bottom links */}
      <div className="px-3 py-4 border-t border-white/10 space-y-1">
        <button
          type="button"
          data-ocid="nav.settings.button"
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-white/60 hover:text-white hover:bg-white/8 transition-all"
          onClick={onSettingsOpen}
        >
          <Settings size={16} />
          Settings
        </button>
        <button
          type="button"
          data-ocid="nav.support.button"
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-white/60 hover:text-white hover:bg-white/8 transition-all"
          onClick={onSupportOpen}
        >
          <HelpCircle size={16} />
          Support
        </button>
      </div>
    </>
  );
}

export default function Sidebar({
  currentPage,
  onNavigate,
  userName,
  sidebarOpen,
  setSidebarOpen,
}: SidebarProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const { logo } = useCompanyLogo();
  const { sidebarGradient } = useTheme();
  const gradientStyle = { background: getSidebarGradientCSS(sidebarGradient) };

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex fixed left-0 top-0 h-screen w-[240px] flex-col z-30"
        style={gradientStyle}
      >
        <NavContent
          currentPage={currentPage}
          onNavigate={onNavigate}
          userName={userName}
          onSettingsOpen={() => setSettingsOpen(true)}
          onSupportOpen={() => setSupportOpen(true)}
          logo={logo}
        />
      </aside>

      {/* Mobile sheet drawer */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent
          side="left"
          className="p-0 w-[240px] border-0"
          style={gradientStyle}
        >
          <div className="flex flex-col h-full">
            <NavContent
              currentPage={currentPage}
              onNavigate={onNavigate}
              userName={userName}
              onSettingsOpen={() => {
                setSidebarOpen(false);
                setTimeout(() => setSettingsOpen(true), 150);
              }}
              onSupportOpen={() => {
                setSidebarOpen(false);
                setTimeout(() => setSupportOpen(true), 150);
              }}
              logo={logo}
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* Dialogs rendered outside Sheet to avoid portal conflicts */}
      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        userName={userName}
      />
      <SupportDialog open={supportOpen} onClose={() => setSupportOpen(false)} />
    </>
  );
}
