import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { ChartConfig } from "@/components/ui/chart";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  BookOpen,
  Download,
  Loader2,
  PlusCircle,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { AccountingEntryType } from "../../backend.d";
import {
  useAccountingSummary,
  useAllAccountEntries,
  useCreateAccountEntry,
  useIsAdmin,
} from "../../hooks/useQueries";

function formatDate(timestamp: bigint): string {
  const ms = Number(timestamp) / 1_000_000;
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

const chartConfig: ChartConfig = {
  income: {
    label: "Income",
    color: "#16a34a",
  },
  expense: {
    label: "Expense",
    color: "#ef4444",
  },
};

export default function Accounting() {
  const { data: entries = [], isLoading: entriesLoading } =
    useAllAccountEntries();
  const { data: summary, isLoading: summaryLoading } = useAccountingSummary();
  const createEntry = useCreateAccountEntry();
  const { data: isAdmin } = useIsAdmin();

  const [activeTab, setActiveTab] = useState("all");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [entryType, setEntryType] = useState<AccountingEntryType>(
    AccountingEntryType.income,
  );

  const filteredEntries = entries.filter((e) => {
    if (activeTab === "income")
      return e.entryType === AccountingEntryType.income;
    if (activeTab === "expense")
      return e.entryType === AccountingEntryType.expense;
    return true;
  });

  // Chart data: last 6 months grouped by month
  const chartData = useMemo(() => {
    const now = new Date();
    const months: {
      key: string;
      label: string;
      income: number;
      expense: number;
    }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
        label: d.toLocaleDateString("en-IN", {
          month: "short",
          year: "2-digit",
        }),
        income: 0,
        expense: 0,
      });
    }
    for (const entry of entries) {
      const ms = Number(entry.timestamp) / 1_000_000;
      const d = new Date(ms);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const bucket = months.find((m) => m.key === key);
      if (bucket) {
        if (entry.entryType === AccountingEntryType.income) {
          bucket.income += entry.amount;
        } else {
          bucket.expense += entry.amount;
        }
      }
    }
    return months;
  }, [entries]);

  const hasChartData = chartData.some((m) => m.income > 0 || m.expense > 0);

  const handleSubmit = async () => {
    if (!title.trim() || !amount || !category.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    try {
      await createEntry.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        amount: Number(amount),
        entryType,
        category: category.trim(),
      });
      toast.success("Entry added successfully");
      setTitle("");
      setDescription("");
      setAmount("");
      setCategory("");
      setEntryType(AccountingEntryType.income);
    } catch {
      toast.error("Failed to add entry");
    }
  };

  const handleExportCSV = () => {
    const header = [
      "Date",
      "Title",
      "Category",
      "Description",
      "Type",
      "Amount",
    ];
    const rows = filteredEntries.map((e) => [
      formatDate(e.timestamp),
      `"${e.title.replace(/"/g, '""')}"`,
      `"${e.category.replace(/"/g, '""')}"`,
      `"${(e.description || "").replace(/"/g, '""')}"`,
      e.entryType === AccountingEntryType.income ? "Income" : "Expense",
      e.amount,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const today = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `transactions-${today}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  const netBalance = summary?.netBalance ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
          <BookOpen size={18} className="text-primary" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-foreground">Accounting</h1>
          <p className="text-xs text-muted-foreground">
            Track income &amp; expenses
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Total Income */}
        <Card
          className="border-border shadow-card"
          data-ocid="accounting.income.card"
        >
          <CardContent className="p-4">
            {summaryLoading ? (
              <Skeleton className="h-12 w-full" />
            ) : (
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-green-600">
                  <ArrowUpCircle size={16} />
                  <span className="text-xs font-semibold uppercase tracking-wide">
                    Total Income
                  </span>
                </div>
                <p className="text-xl font-bold text-green-600">
                  {formatCurrency(summary?.totalIncome ?? 0)}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Total Expenses */}
        <Card
          className="border-border shadow-card"
          data-ocid="accounting.expense.card"
        >
          <CardContent className="p-4">
            {summaryLoading ? (
              <Skeleton className="h-12 w-full" />
            ) : (
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-red-500">
                  <ArrowDownCircle size={16} />
                  <span className="text-xs font-semibold uppercase tracking-wide">
                    Total Expenses
                  </span>
                </div>
                <p className="text-xl font-bold text-red-500">
                  {formatCurrency(summary?.totalExpenses ?? 0)}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Net Balance */}
        <Card
          className="border-border shadow-card"
          data-ocid="accounting.balance.card"
        >
          <CardContent className="p-4">
            {summaryLoading ? (
              <Skeleton className="h-12 w-full" />
            ) : (
              <div className="flex flex-col gap-1">
                <div
                  className={`flex items-center gap-1.5 ${
                    netBalance >= 0 ? "text-green-600" : "text-red-500"
                  }`}
                >
                  {netBalance >= 0 ? (
                    <TrendingUp size={16} />
                  ) : (
                    <TrendingDown size={16} />
                  )}
                  <span className="text-xs font-semibold uppercase tracking-wide">
                    Net Balance
                  </span>
                </div>
                <p
                  className={`text-xl font-bold ${
                    netBalance >= 0 ? "text-green-600" : "text-red-500"
                  }`}
                >
                  {formatCurrency(netBalance)}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Entry Count */}
        <Card
          className="border-border shadow-card"
          data-ocid="accounting.count.card"
        >
          <CardContent className="p-4">
            {summaryLoading ? (
              <Skeleton className="h-12 w-full" />
            ) : (
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-primary">
                  <BookOpen size={16} />
                  <span className="text-xs font-semibold uppercase tracking-wide">
                    Total Entries
                  </span>
                </div>
                <p className="text-xl font-bold text-foreground">
                  {Number(summary?.entryCount ?? 0)}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Income vs Expenses Chart */}
      <Card
        className="border-border shadow-card"
        data-ocid="accounting.chart.panel"
      >
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <TrendingUp size={16} className="text-primary" />
            Income vs Expenses
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Last 6 months overview
          </p>
        </CardHeader>
        <CardContent>
          {entriesLoading ? (
            <Skeleton
              className="h-48 w-full"
              data-ocid="accounting.chart.loading_state"
            />
          ) : !hasChartData ? (
            <div
              className="flex flex-col items-center justify-center h-48 text-muted-foreground"
              data-ocid="accounting.chart.empty_state"
            >
              <TrendingUp size={32} className="mb-2 opacity-30" />
              <p className="text-sm">No data to display</p>
            </div>
          ) : (
            <ChartContainer config={chartConfig} className="h-48 w-full">
              <BarChart data={chartData} barCategoryGap="30%" barGap={4}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) =>
                        `₹${Number(value).toLocaleString("en-IN")}`
                      }
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar
                  dataKey="income"
                  fill="var(--color-income)"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="expense"
                  fill="var(--color-expense)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      {/* Add Entry Form (admin only) */}
      {isAdmin && (
        <Card
          className="border-border shadow-card"
          data-ocid="accounting.form.panel"
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <PlusCircle size={16} className="text-primary" />
              Add Transaction
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="acc-title">Title *</Label>
                <Input
                  id="acc-title"
                  data-ocid="accounting.title.input"
                  placeholder="e.g. Office Rent"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="acc-category">Category *</Label>
                <Input
                  id="acc-category"
                  data-ocid="accounting.category.input"
                  placeholder="e.g. Operations"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="acc-amount">Amount (₹) *</Label>
                <Input
                  id="acc-amount"
                  data-ocid="accounting.amount.input"
                  type="number"
                  placeholder="e.g. 25000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Entry Type</Label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    data-ocid="accounting.income.toggle"
                    onClick={() => setEntryType(AccountingEntryType.income)}
                    className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg border py-2 text-sm font-medium transition-all ${
                      entryType === AccountingEntryType.income
                        ? "bg-green-100 border-green-400 text-green-700"
                        : "border-border text-muted-foreground hover:bg-muted/40"
                    }`}
                  >
                    <ArrowUpCircle size={14} /> Income
                  </button>
                  <button
                    type="button"
                    data-ocid="accounting.expense.toggle"
                    onClick={() => setEntryType(AccountingEntryType.expense)}
                    className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg border py-2 text-sm font-medium transition-all ${
                      entryType === AccountingEntryType.expense
                        ? "bg-red-100 border-red-400 text-red-600"
                        : "border-border text-muted-foreground hover:bg-muted/40"
                    }`}
                  >
                    <ArrowDownCircle size={14} /> Expense
                  </button>
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="acc-desc">Description</Label>
              <Textarea
                id="acc-desc"
                data-ocid="accounting.description.textarea"
                placeholder="Optional notes about this transaction..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="resize-none"
              />
            </div>
            <Button
              data-ocid="accounting.submit_button"
              onClick={handleSubmit}
              disabled={createEntry.isPending || !title || !amount || !category}
              className="w-full sm:w-auto"
            >
              {createEntry.isPending ? (
                <Loader2 size={14} className="animate-spin mr-1.5" />
              ) : (
                <PlusCircle size={14} className="mr-1.5" />
              )}
              {createEntry.isPending ? "Adding..." : "Add Transaction"}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Transactions List */}
      <Card className="border-border shadow-card">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-semibold">
                Transactions
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {filteredEntries.length} entries
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                data-ocid="accounting.export.button"
                onClick={handleExportCSV}
                disabled={filteredEntries.length === 0}
                className="h-8 text-xs gap-1.5"
              >
                <Download size={13} />
                Export CSV
              </Button>
              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                data-ocid="accounting.filter.tab"
              >
                <TabsList className="h-8">
                  <TabsTrigger
                    value="all"
                    className="text-xs px-3 h-6"
                    data-ocid="accounting.all.tab"
                  >
                    All
                  </TabsTrigger>
                  <TabsTrigger
                    value="income"
                    className="text-xs px-3 h-6"
                    data-ocid="accounting.income.tab"
                  >
                    Income
                  </TabsTrigger>
                  <TabsTrigger
                    value="expense"
                    className="text-xs px-3 h-6"
                    data-ocid="accounting.expense.tab"
                  >
                    Expenses
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {entriesLoading ? (
            <div className="space-y-2" data-ocid="accounting.loading_state">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : filteredEntries.length === 0 ? (
            <div
              className="text-center py-12 text-muted-foreground"
              data-ocid="accounting.empty_state"
            >
              <BookOpen size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">No transactions found</p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                        Title
                      </th>
                      <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                        Category
                      </th>
                      <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                        Description
                      </th>
                      <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                        Date
                      </th>
                      <th className="text-right py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEntries.map((entry, i) => (
                      <tr
                        key={String(entry.id)}
                        className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                        data-ocid={`accounting.item.${i + 1}`}
                      >
                        <td className="py-3 px-3 font-medium">{entry.title}</td>
                        <td className="py-3 px-3">
                          <Badge variant="secondary" className="text-xs">
                            {entry.category}
                          </Badge>
                        </td>
                        <td className="py-3 px-3 text-muted-foreground text-xs max-w-[180px] truncate">
                          {entry.description || "—"}
                        </td>
                        <td className="py-3 px-3 text-muted-foreground text-xs">
                          {formatDate(entry.timestamp)}
                        </td>
                        <td
                          className={`py-3 px-3 text-right font-semibold ${
                            entry.entryType === AccountingEntryType.income
                              ? "text-green-600"
                              : "text-red-500"
                          }`}
                        >
                          {entry.entryType === AccountingEntryType.income
                            ? "+"
                            : "-"}
                          {formatCurrency(entry.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile card list */}
              <div className="space-y-3 md:hidden">
                {filteredEntries.map((entry, i) => (
                  <div
                    key={String(entry.id)}
                    className="rounded-lg border border-border bg-muted/20 p-4 space-y-2"
                    data-ocid={`accounting.item.${i + 1}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-foreground">
                          {entry.title}
                        </p>
                        <Badge variant="secondary" className="text-xs mt-1">
                          {entry.category}
                        </Badge>
                      </div>
                      <span
                        className={`font-bold text-sm flex-shrink-0 ${
                          entry.entryType === AccountingEntryType.income
                            ? "text-green-600"
                            : "text-red-500"
                        }`}
                      >
                        {entry.entryType === AccountingEntryType.income
                          ? "+"
                          : "-"}
                        {formatCurrency(entry.amount)}
                      </span>
                    </div>
                    {entry.description && (
                      <p className="text-xs text-muted-foreground">
                        {entry.description}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {formatDate(entry.timestamp)}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
