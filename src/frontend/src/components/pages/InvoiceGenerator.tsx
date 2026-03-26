import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { IndianRupee, Loader2, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  InvoiceStatus,
  useAllInvoices,
  useCreateInvoice,
  useUpdateInvoiceStatus,
} from "../../hooks/useQueries";

export default function InvoiceGenerator() {
  const { data: invoices = [], isLoading } = useAllInvoices();
  const createInvoice = useCreateInvoice();
  const updateStatus = useUpdateInvoiceStatus();

  const [open, setOpen] = useState(false);
  const [clientName, setClientName] = useState("");
  const [amount, setAmount] = useState("");

  const totalRevenue = invoices
    .filter((inv) => inv.status === InvoiceStatus.paid)
    .reduce((sum, inv) => sum + inv.amount, 0);

  const handleCreate = async () => {
    if (!clientName.trim() || !amount) return;
    try {
      await createInvoice.mutateAsync({
        clientName: clientName.trim(),
        amount: Number(amount),
      });
      toast.success("Invoice created");
      setClientName("");
      setAmount("");
      setOpen(false);
    } catch {
      toast.error("Failed to create invoice");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      {/* Revenue Summary */}
      <Card className="shadow-card border-border">
        <CardContent className="p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600">
              <IndianRupee size={20} />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Total Revenue (Paid)
              </p>
              <p
                className="text-2xl font-bold text-foreground"
                data-ocid="invoices.revenue.card"
              >
                ₹{totalRevenue.toLocaleString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Invoices Table */}
      <Card className="shadow-card border-border">
        <CardHeader className="flex-row items-center justify-between pb-4">
          <div>
            <CardTitle className="text-base font-semibold">
              All Invoices
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              {invoices.length} total invoices
            </p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button
                size="sm"
                data-ocid="invoices.open_modal_button"
                className="gap-1.5"
              >
                <Plus size={14} /> New Invoice
              </Button>
            </DialogTrigger>
            <DialogContent data-ocid="invoices.dialog">
              <DialogHeader>
                <DialogTitle>Create New Invoice</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="space-y-1.5">
                  <Label htmlFor="inv-client">Client Name</Label>
                  <Input
                    id="inv-client"
                    data-ocid="invoices.input"
                    placeholder="e.g. Mehta Industries"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="inv-amount">Invoice Amount (₹)</Label>
                  <Input
                    id="inv-amount"
                    data-ocid="invoices.amount.input"
                    type="number"
                    placeholder="e.g. 75000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  data-ocid="invoices.cancel_button"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  data-ocid="invoices.submit_button"
                  onClick={handleCreate}
                  disabled={createInvoice.isPending || !clientName || !amount}
                >
                  {createInvoice.isPending ? (
                    <Loader2 size={14} className="animate-spin mr-1" />
                  ) : null}
                  Create Invoice
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2" data-ocid="invoices.loading_state">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : invoices.length === 0 ? (
            <div
              className="text-center py-10 text-muted-foreground"
              data-ocid="invoices.empty_state"
            >
              No invoices created yet
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                        Client Name
                      </th>
                      <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                        Amount
                      </th>
                      <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                        Status
                      </th>
                      <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                        Update
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((inv, i) => (
                      <tr
                        key={String(inv.id)}
                        className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                        data-ocid={`invoices.item.${i + 1}`}
                      >
                        <td className="py-3 px-3 font-medium">
                          {inv.clientName}
                        </td>
                        <td className="py-3 px-3 text-muted-foreground">
                          ₹{inv.amount.toLocaleString()}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                              inv.status === InvoiceStatus.paid
                                ? "bg-green-100 text-green-700 border-green-200"
                                : "bg-yellow-100 text-yellow-700 border-yellow-200"
                            }`}
                          >
                            {inv.status}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <Select
                            value={inv.status}
                            onValueChange={(val) =>
                              updateStatus.mutate({
                                id: inv.id,
                                status: val as InvoiceStatus,
                              })
                            }
                          >
                            <SelectTrigger
                              className="h-7 w-28 text-xs"
                              data-ocid={`invoices.status.select.${i + 1}`}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={InvoiceStatus.unpaid}>
                                Pending
                              </SelectItem>
                              <SelectItem value={InvoiceStatus.paid}>
                                Paid
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile card list */}
              <div className="space-y-3 md:hidden">
                {invoices.map((inv, i) => (
                  <div
                    key={String(inv.id)}
                    className="rounded-lg border border-border bg-muted/20 p-4 space-y-3"
                    data-ocid={`invoices.item.${i + 1}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {inv.clientName}
                      </p>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border flex-shrink-0 ${
                          inv.status === InvoiceStatus.paid
                            ? "bg-green-100 text-green-700 border-green-200"
                            : "bg-yellow-100 text-yellow-700 border-yellow-200"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Amount:{" "}
                      <span className="font-medium text-foreground">
                        ₹{inv.amount.toLocaleString()}
                      </span>
                    </p>
                    <Select
                      value={inv.status}
                      onValueChange={(val) =>
                        updateStatus.mutate({
                          id: inv.id,
                          status: val as InvoiceStatus,
                        })
                      }
                    >
                      <SelectTrigger
                        className="h-8 w-full text-xs"
                        data-ocid={`invoices.status.select.${i + 1}`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={InvoiceStatus.unpaid}>
                          Pending
                        </SelectItem>
                        <SelectItem value={InvoiceStatus.paid}>Paid</SelectItem>
                      </SelectContent>
                    </Select>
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
