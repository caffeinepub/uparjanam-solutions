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
import { FileText, Loader2, Plus, Upload, X } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  LoanStatus,
  useAllLoans,
  useCreateLoan,
  useUpdateLoanStatus,
} from "../../hooks/useQueries";

const STATUS_STYLES: Record<string, string> = {
  [LoanStatus.pending]: "bg-yellow-100 text-yellow-700 border-yellow-200",
  [LoanStatus.approved]: "bg-green-100 text-green-700 border-green-200",
  [LoanStatus.rejected]: "bg-red-100 text-red-700 border-red-200",
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function LoanManagement() {
  const { data: loans = [], isLoading } = useAllLoans();
  const createLoan = useCreateLoan();
  const updateStatus = useUpdateLoanStatus();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setName("");
    setAmount("");
    setDocFile(null);
  };

  const handleOpenChange = (val: boolean) => {
    setOpen(val);
    if (!val) resetForm();
  };

  const handleCreate = async () => {
    if (!name.trim() || !amount) return;
    try {
      await createLoan.mutateAsync({
        name: name.trim(),
        amount: Number(amount),
      });
      if (docFile) {
        toast.success(
          `Loan application created with document: ${docFile.name}`,
        );
      } else {
        toast.success("Loan application created");
      }
      resetForm();
      setOpen(false);
    } catch {
      toast.error("Failed to create loan");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setDocFile(file);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="shadow-card border-border">
        <CardHeader className="flex-row items-center justify-between pb-4">
          <div>
            <CardTitle className="text-base font-semibold">
              Loan Applications
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              {loans.length} total applications
            </p>
          </div>
          <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
              <Button
                size="sm"
                data-ocid="loans.open_modal_button"
                className="gap-1.5"
              >
                <Plus size={14} /> Add Loan
              </Button>
            </DialogTrigger>
            <DialogContent data-ocid="loans.dialog">
              <DialogHeader>
                <DialogTitle>New Loan Application</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="space-y-1.5">
                  <Label htmlFor="loan-name">Applicant Name</Label>
                  <Input
                    id="loan-name"
                    data-ocid="loans.input"
                    placeholder="e.g. Rajesh Kumar"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="loan-amount">Loan Amount (₹)</Label>
                  <Input
                    id="loan-amount"
                    data-ocid="loans.amount.input"
                    type="number"
                    placeholder="e.g. 500000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Attach Document (Optional)</Label>
                  <input
                    ref={fileInputRef}
                    id="loan-doc-upload"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  {docFile ? (
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted border border-border">
                      <FileText
                        size={18}
                        className="text-primary flex-shrink-0"
                      />
                      <span className="text-sm font-medium truncate flex-1">
                        {docFile.name}
                      </span>
                      <span className="text-xs text-muted-foreground flex-shrink-0">
                        {formatFileSize(docFile.size)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setDocFile(null)}
                        className="text-muted-foreground hover:text-destructive transition-colors flex-shrink-0"
                        aria-label="Remove file"
                        data-ocid="loans.delete_button"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="loan-doc-upload"
                      className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary hover:bg-muted/30 transition-colors block"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const file = e.dataTransfer.files?.[0] ?? null;
                        if (file) setDocFile(file);
                      }}
                      data-ocid="loans.dropzone"
                    >
                      <Upload
                        size={22}
                        className="mx-auto mb-2 text-muted-foreground"
                      />
                      <p className="text-sm font-medium text-foreground">
                        Click to attach document or drag &amp; drop
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        PDF, JPG, PNG up to 10MB
                      </p>
                    </label>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  data-ocid="loans.cancel_button"
                  onClick={() => handleOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button
                  data-ocid="loans.submit_button"
                  onClick={handleCreate}
                  disabled={createLoan.isPending || !name || !amount}
                >
                  {createLoan.isPending ? (
                    <Loader2 size={14} className="animate-spin mr-1" />
                  ) : null}
                  Create Application
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2" data-ocid="loans.loading_state">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : loans.length === 0 ? (
            <div
              className="text-center py-10 text-muted-foreground"
              data-ocid="loans.empty_state"
            >
              No loan applications yet
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                        Applicant Name
                      </th>
                      <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                        Amount
                      </th>
                      <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                        Status
                      </th>
                      <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                        Update Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {loans.map((loan, i) => (
                      <tr
                        key={String(loan.id)}
                        className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                        data-ocid={`loans.item.${i + 1}`}
                      >
                        <td className="py-3 px-3 font-medium">
                          {loan.applicantName}
                        </td>
                        <td className="py-3 px-3 text-muted-foreground">
                          ₹{loan.amount.toLocaleString()}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${STATUS_STYLES[loan.status]}`}
                          >
                            {loan.status}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <Select
                            value={loan.status}
                            onValueChange={(val) =>
                              updateStatus.mutate({
                                id: loan.id,
                                status: val as LoanStatus,
                              })
                            }
                          >
                            <SelectTrigger
                              className="h-7 w-32 text-xs"
                              data-ocid={`loans.status.select.${i + 1}`}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={LoanStatus.pending}>
                                Pending
                              </SelectItem>
                              <SelectItem value={LoanStatus.approved}>
                                Approved
                              </SelectItem>
                              <SelectItem value={LoanStatus.rejected}>
                                Rejected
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
                {loans.map((loan, i) => (
                  <div
                    key={String(loan.id)}
                    className="rounded-lg border border-border bg-muted/20 p-4 space-y-3"
                    data-ocid={`loans.item.${i + 1}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {loan.applicantName}
                      </p>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border flex-shrink-0 ${STATUS_STYLES[loan.status]}`}
                      >
                        {loan.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Amount:{" "}
                      <span className="font-medium text-foreground">
                        ₹{loan.amount.toLocaleString()}
                      </span>
                    </p>
                    <Select
                      value={loan.status}
                      onValueChange={(val) =>
                        updateStatus.mutate({
                          id: loan.id,
                          status: val as LoanStatus,
                        })
                      }
                    >
                      <SelectTrigger
                        className="h-8 w-full text-xs"
                        data-ocid={`loans.status.select.${i + 1}`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={LoanStatus.pending}>
                          Pending
                        </SelectItem>
                        <SelectItem value={LoanStatus.approved}>
                          Approved
                        </SelectItem>
                        <SelectItem value={LoanStatus.rejected}>
                          Rejected
                        </SelectItem>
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
