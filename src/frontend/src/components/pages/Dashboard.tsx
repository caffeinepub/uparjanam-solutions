import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowUpRight,
  FileText,
  Receipt,
  TrendingUp,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { LoanStatus } from "../../backend.d";
import {
  useAllInvoices,
  useAllLoans,
  useSummaryStats,
} from "../../hooks/useQueries";

const MONTHLY_DATA = [
  { month: "Jan", value: 30 },
  { month: "Feb", value: 45 },
  { month: "Mar", value: 38 },
  { month: "Apr", value: 60 },
  { month: "May", value: 55 },
  { month: "Jun", value: 72 },
  { month: "Jul", value: 68 },
  { month: "Aug", value: 85 },
  { month: "Sep", value: 78 },
  { month: "Oct", value: 95 },
  { month: "Nov", value: 88 },
  { month: "Dec", value: 110 },
];

function MiniLineChart() {
  const W = 480;
  const H = 120;
  const PAD = { top: 12, right: 16, bottom: 24, left: 36 };
  const chartW = W - PAD.left - PAD.right;
  const chartH = H - PAD.top - PAD.bottom;
  const maxVal = Math.max(...MONTHLY_DATA.map((d) => d.value));
  const minVal = Math.min(...MONTHLY_DATA.map((d) => d.value));
  const range = maxVal - minVal || 1;

  const pts = MONTHLY_DATA.map((d, i) => ({
    x: PAD.left + (i / (MONTHLY_DATA.length - 1)) * chartW,
    y: PAD.top + chartH - ((d.value - minVal) / range) * chartH,
  }));

  const linePath = pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");
  const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${PAD.top + chartH} L ${pts[0].x} ${PAD.top + chartH} Z`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      style={{ height: 120 }}
      aria-label="Monthly loan disbursements line chart"
      role="img"
    >
      <title>Monthly Loan Disbursements</title>
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2563EB" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#2563EB" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((r) => (
        <line
          key={r}
          x1={PAD.left}
          x2={PAD.left + chartW}
          y1={PAD.top + chartH * r}
          y2={PAD.top + chartH * r}
          stroke="#E6EAF0"
          strokeWidth={1}
        />
      ))}
      <path d={areaPath} fill="url(#areaGrad)" />
      <path
        d={linePath}
        fill="none"
        stroke="#2563EB"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {pts.map((p, i) => (
        <circle
          // biome-ignore lint/suspicious/noArrayIndexKey: static chart data
          key={i}
          cx={p.x}
          cy={p.y}
          r={3}
          fill="#2563EB"
          stroke="white"
          strokeWidth={1.5}
        />
      ))}
      {MONTHLY_DATA.map((d, i) => (
        <text
          // biome-ignore lint/suspicious/noArrayIndexKey: static chart data
          key={i}
          x={pts[i].x}
          y={H - 4}
          textAnchor="middle"
          fontSize={9}
          fill="#6B7280"
        >
          {d.month}
        </text>
      ))}
    </svg>
  );
}

const STATUS_COLORS: Record<string, string> = {
  [LoanStatus.pending]: "bg-yellow-100 text-yellow-700 border-yellow-200",
  [LoanStatus.approved]: "bg-green-100 text-green-700 border-green-200",
  [LoanStatus.rejected]: "bg-red-100 text-red-700 border-red-200",
};

const INR = "\u20B9";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useSummaryStats();
  const { data: loans = [], isLoading: loansLoading } = useAllLoans();
  const { data: invoices = [] } = useAllInvoices();

  const pendingLoans = loans.filter((l) => l.status === LoanStatus.pending);

  const recentActivity = [
    ...loans.slice(-3).map((l) => ({
      id: `loan-${String(l.id)}`,
      icon: <FileText size={14} />,
      title: `Loan application by ${l.applicantName}`,
      sub: `${INR}${l.amount.toLocaleString()} \u2014 ${l.status}`,
      color: "bg-blue-100 text-blue-600",
    })),
    ...invoices.slice(-2).map((inv) => ({
      id: `inv-${String(inv.id)}`,
      icon: <Receipt size={14} />,
      title: `Invoice for ${inv.clientName}`,
      sub: `${INR}${inv.amount.toLocaleString()} \u2014 ${inv.status}`,
      color: "bg-purple-100 text-purple-600",
    })),
  ];

  const kpis = [
    {
      label: "Total Loans",
      value: stats ? Number(stats.loanCount) : 0,
      icon: <FileText size={18} />,
      delta: "+12%",
    },
    {
      label: "DSA Partners",
      value: stats ? Number(stats.partnerCount) : 0,
      icon: <TrendingUp size={18} />,
      delta: "+5%",
    },
    {
      label: "Employees",
      value: stats ? Number(stats.employeeCount) : 0,
      icon: <Users size={18} />,
      delta: "+2%",
    },
    {
      label: "Invoices",
      value: stats ? Number(stats.invoiceCount) : 0,
      icon: <Receipt size={18} />,
      delta: "+18%",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold text-foreground">Welcome back 👋</h2>
        <p className="text-muted-foreground text-sm mt-0.5">
          Here&apos;s what&apos;s happening with your portfolio today.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.07 }}
          >
            <Card className="shadow-card border-border">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-primary">
                    {kpi.icon}
                  </div>
                  <span className="flex items-center gap-1 text-xs font-semibold text-success">
                    <ArrowUpRight size={12} />
                    {kpi.delta}
                  </span>
                </div>
                <div className="mt-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    {kpi.label}
                  </p>
                  {statsLoading ? (
                    <Skeleton className="h-7 w-16 mt-1" />
                  ) : (
                    <p
                      className="text-2xl font-bold text-foreground mt-0.5"
                      data-ocid={`dashboard.kpi.${idx + 1}`}
                    >
                      {kpi.value.toLocaleString()}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Chart */}
        <Card className="xl:col-span-2 shadow-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              Monthly Loan Disbursements
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              {INR} in Lakhs &mdash; Jan to Dec 2025
            </p>
          </CardHeader>
          <CardContent>
            <MiniLineChart />
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="shadow-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentActivity.length === 0 ? (
              <div
                className="text-muted-foreground text-sm"
                data-ocid="dashboard.activity.empty_state"
              >
                No recent activity
              </div>
            ) : (
              recentActivity.map((a, i) => (
                <div
                  key={a.id}
                  className="flex items-start gap-3"
                  data-ocid={`dashboard.activity.item.${i + 1}`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${a.color}`}
                  >
                    {a.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {a.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{a.sub}</p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Pending Loans Table */}
      <Card className="shadow-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">
            Pending Loan Applications
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            {pendingLoans.length} application(s) awaiting review
          </p>
        </CardHeader>
        <CardContent>
          {loansLoading ? (
            <div
              className="space-y-2"
              data-ocid="dashboard.loans.loading_state"
            >
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : pendingLoans.length === 0 ? (
            <div
              className="text-muted-foreground text-sm py-4 text-center"
              data-ocid="dashboard.loans.empty_state"
            >
              No pending applications
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground bg-muted/40 rounded-tl">
                    Applicant
                  </th>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground bg-muted/40">
                    Amount
                  </th>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground bg-muted/40 rounded-tr">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {pendingLoans.map((loan, i) => (
                  <tr
                    key={String(loan.id)}
                    className="border-b border-border last:border-0"
                    data-ocid={`dashboard.loans.item.${i + 1}`}
                  >
                    <td className="py-2.5 px-3 font-medium">
                      {loan.applicantName}
                    </td>
                    <td className="py-2.5 px-3 text-muted-foreground">
                      {INR}
                      {loan.amount.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${STATUS_COLORS[loan.status]}`}
                      >
                        {loan.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
