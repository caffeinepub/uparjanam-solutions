import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Briefcase,
  Download,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Printer,
  Receipt,
  Trash2,
  User,
  UserCheck,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  useAddEmployee,
  useAllEmployees,
  useRemoveEmployee,
  useUpdateEmployee,
} from "../../hooks/useQueries";
import {
  generateJoiningLetter,
  generateOfferLetter,
  generateSalarySlip,
} from "../../utils/documentGenerator";

interface EmpData {
  id: bigint;
  name: string;
  role: string;
}

interface DocState {
  title: string;
  html: string;
  css: string;
}

// ── Print style injected once ─────────────────────────────────────────────────
const PRINT_STYLE_ID = "uparjanam-doc-print-style";
function ensurePrintStyle() {
  if (document.getElementById(PRINT_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = PRINT_STYLE_ID;
  style.textContent = `
    @media print {
      body * { visibility: hidden !important; }
      .uparjanam-doc-print-area, .uparjanam-doc-print-area * { visibility: visible !important; }
      .uparjanam-doc-print-area { position: fixed; left: 0; top: 0; width: 100%; padding: 40px; background: #fff; z-index: 99999; }
    }
  `;
  document.head.appendChild(style);
}

// ── Document Viewer Overlay ──────────────────────────────────────────────────
function DocumentViewer({
  title,
  html,
  css,
  onClose,
}: { title: string; html: string; css: string; onClose: () => void }) {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ensurePrintStyle();
    if (contentRef.current) {
      let styleEl = contentRef.current.querySelector(
        ".doc-scoped-style",
      ) as HTMLStyleElement | null;
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.className = "doc-scoped-style";
        contentRef.current.prepend(styleEl);
      }
      styleEl.textContent = css;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [css]);

  const handlePrint = () => window.print();

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col bg-gray-100"
      data-ocid="hr.document_viewer.modal"
    >
      <div
        className="flex items-center justify-between gap-3 px-4 py-3 bg-[#1a3a5c] text-white shadow-lg flex-shrink-0"
        style={{ printColorAdjust: "exact" }}
        aria-label="Document toolbar"
      >
        <span className="font-semibold text-sm truncate flex-1">{title}</span>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white border-0"
            onClick={handlePrint}
            data-ocid="hr.document_viewer.primary_button"
          >
            <Download size={14} /> Download PDF
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5 border-white/30 text-white hover:bg-white/10 hover:text-white"
            onClick={handlePrint}
            data-ocid="hr.document_viewer.secondary_button"
          >
            <Printer size={14} /> Print
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="text-white hover:bg-white/10 hover:text-white"
            onClick={onClose}
            data-ocid="hr.document_viewer.close_button"
          >
            <X size={16} />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-4">
        <div
          ref={contentRef}
          className="uparjanam-doc-print-area bg-white mx-auto rounded-lg shadow-xl"
          style={{
            maxWidth: 900,
            padding: "40px",
            fontFamily: "'Segoe UI', Arial, sans-serif",
            fontSize: 13,
            color: "#1a1a2e",
          }}
          // biome-ignore lint/security/noDangerouslySetInnerHtml: controlled internal doc HTML
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  );
}

// ── Offer Letter Dialog ──────────────────────────────────────────────────────
function OfferLetterDialog({
  employee,
  empIndex,
  onShowDoc,
}: {
  employee: EmpData;
  empIndex: number;
  onShowDoc: (doc: DocState) => void;
}) {
  const [open, setOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [position, setPosition] = useState(employee.role);
  const [annualCtc, setAnnualCtc] = useState("");
  const [reportingManager, setReportingManager] = useState("");

  const handleGenerate = () => {
    if (!startDate || !position || !annualCtc || !reportingManager) {
      toast.error("Please fill all fields");
      return;
    }
    const result = generateOfferLetter(employee, {
      startDate,
      position,
      annualCtc,
      reportingManager,
    });
    setOpen(false);
    onShowDoc({ title: `Offer Letter — ${employee.name}`, ...result });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 text-xs"
          data-ocid={`hr.offer_letter.open_modal_button.${empIndex}`}
        >
          <FileText size={13} /> Offer Letter
        </Button>
      </DialogTrigger>
      <DialogContent data-ocid={`hr.offer_letter.dialog.${empIndex}`}>
        <DialogHeader>
          <DialogTitle>Generate Offer Letter — {employee.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Start Date</Label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              data-ocid={`hr.offer_letter.input.${empIndex}`}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Position / Designation</Label>
            <Input
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              placeholder="e.g. Loan Officer"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Annual CTC (₹)</Label>
            <Input
              type="number"
              value={annualCtc}
              onChange={(e) => setAnnualCtc(e.target.value)}
              placeholder="e.g. 600000"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Reporting Manager</Label>
            <Input
              value={reportingManager}
              onChange={(e) => setReportingManager(e.target.value)}
              placeholder="e.g. Rahul Gupta"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            data-ocid={`hr.offer_letter.cancel_button.${empIndex}`}
          >
            Cancel
          </Button>
          <Button
            onClick={handleGenerate}
            data-ocid={`hr.offer_letter.submit_button.${empIndex}`}
          >
            <FileText size={14} className="mr-1.5" /> Generate & View
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Joining Letter Dialog ────────────────────────────────────────────────────
function JoiningLetterDialog({
  employee,
  empIndex,
  onShowDoc,
}: {
  employee: EmpData;
  empIndex: number;
  onShowDoc: (doc: DocState) => void;
}) {
  const [open, setOpen] = useState(false);
  const [joiningDate, setJoiningDate] = useState("");
  const [department, setDepartment] = useState("");
  const employeeId = `EMP-${String(empIndex).padStart(3, "0")}`;

  const handleGenerate = () => {
    if (!joiningDate || !department) {
      toast.error("Please fill all fields");
      return;
    }
    const result = generateJoiningLetter(employee, {
      joiningDate,
      department,
      employeeId,
    });
    setOpen(false);
    onShowDoc({ title: `Joining Letter — ${employee.name}`, ...result });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 text-xs"
          data-ocid={`hr.joining_letter.open_modal_button.${empIndex}`}
        >
          <UserCheck size={13} /> Joining Letter
        </Button>
      </DialogTrigger>
      <DialogContent data-ocid={`hr.joining_letter.dialog.${empIndex}`}>
        <DialogHeader>
          <DialogTitle>Generate Joining Letter — {employee.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Employee ID</Label>
            <Input value={employeeId} disabled className="bg-muted" />
          </div>
          <div className="space-y-1.5">
            <Label>Joining Date</Label>
            <Input
              type="date"
              value={joiningDate}
              onChange={(e) => setJoiningDate(e.target.value)}
              data-ocid={`hr.joining_letter.input.${empIndex}`}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Department</Label>
            <Input
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g. Operations"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            data-ocid={`hr.joining_letter.cancel_button.${empIndex}`}
          >
            Cancel
          </Button>
          <Button
            onClick={handleGenerate}
            data-ocid={`hr.joining_letter.submit_button.${empIndex}`}
          >
            <UserCheck size={14} className="mr-1.5" /> Generate & View
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Salary Slip Dialog ───────────────────────────────────────────────────────
function SalarySlipDialog({
  employee,
  empIndex,
  onShowDoc,
}: {
  employee: EmpData;
  empIndex: number;
  onShowDoc: (doc: DocState) => void;
}) {
  const [open, setOpen] = useState(false);
  const [monthYear, setMonthYear] = useState("");
  const [basic, setBasic] = useState("");
  const [hra, setHra] = useState("");
  const [ta, setTa] = useState("");
  const [other, setOther] = useState("");
  const [pf, setPf] = useState("");
  const [pt, setPt] = useState("");

  const n = (v: string) => Number(v) || 0;
  const gross = n(basic) + n(hra) + n(ta) + n(other);
  const deductions = n(pf) + n(pt);
  const net = gross - deductions;
  const employeeId = `EMP-${String(empIndex).padStart(3, "0")}`;

  const handleGenerate = () => {
    if (!monthYear || !basic) {
      toast.error("Please provide at least month/year and basic salary");
      return;
    }
    const result = generateSalarySlip(employee, {
      monthYear,
      basic: n(basic),
      hra: n(hra),
      ta: n(ta),
      otherAllowances: n(other),
      pf: n(pf),
      professionalTax: n(pt),
      employeeId,
    });
    setOpen(false);
    onShowDoc({ title: `Salary Slip — ${employee.name}`, ...result });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 text-xs"
          data-ocid={`hr.salary_slip.open_modal_button.${empIndex}`}
        >
          <Receipt size={13} /> Salary Slip
        </Button>
      </DialogTrigger>
      <DialogContent
        className="max-w-lg"
        data-ocid={`hr.salary_slip.dialog.${empIndex}`}
      >
        <DialogHeader>
          <DialogTitle>Generate Salary Slip — {employee.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Month / Year</Label>
            <Input
              type="month"
              value={monthYear}
              onChange={(e) => setMonthYear(e.target.value)}
              data-ocid={`hr.salary_slip.input.${empIndex}`}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Basic Salary (₹)</Label>
              <Input
                type="number"
                value={basic}
                onChange={(e) => setBasic(e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-1.5">
              <Label>HRA (₹)</Label>
              <Input
                type="number"
                value={hra}
                onChange={(e) => setHra(e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Transport Allowance (₹)</Label>
              <Input
                type="number"
                value={ta}
                onChange={(e) => setTa(e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Other Allowances (₹)</Label>
              <Input
                type="number"
                value={other}
                onChange={(e) => setOther(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>
          <div className="rounded-lg bg-muted/40 border border-border p-3 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Gross Earnings</span>
            <span className="font-semibold">
              ₹ {gross.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>PF Deduction (₹)</Label>
              <Input
                type="number"
                value={pf}
                onChange={(e) => setPf(e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Professional Tax (₹)</Label>
              <Input
                type="number"
                value={pt}
                onChange={(e) => setPt(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>
          <div className="rounded-lg bg-primary/10 border border-primary/20 p-3 flex items-center justify-between text-sm">
            <span className="font-semibold text-primary">
              Net Salary (Take Home)
            </span>
            <span className="font-bold text-primary text-base">
              ₹ {net.toLocaleString("en-IN")}
            </span>
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            data-ocid={`hr.salary_slip.cancel_button.${empIndex}`}
          >
            Cancel
          </Button>
          <Button
            onClick={handleGenerate}
            data-ocid={`hr.salary_slip.submit_button.${empIndex}`}
          >
            <Receipt size={14} className="mr-1.5" /> Generate & View
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Edit Employee Dialog ────────────────────────────────────────────────────
function EditEmployeeDialog({
  employee,
}: {
  employee: EmpData;
}) {
  const updateEmployee = useUpdateEmployee();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(employee.name);
  const [role, setRole] = useState(employee.role);

  const handleOpen = (val: boolean) => {
    if (val) {
      setName(employee.name);
      setRole(employee.role);
    }
    setOpen(val);
  };

  const handleSave = async () => {
    if (!name.trim() || !role.trim()) return;
    try {
      await updateEmployee.mutateAsync({
        id: employee.id,
        name: name.trim(),
        role: role.trim(),
      });
      toast.success("Employee updated");
      setOpen(false);
    } catch {
      toast.error("Failed to update employee");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 text-xs"
          data-ocid="hr.edit_button"
        >
          <Pencil size={13} /> Edit
        </Button>
      </DialogTrigger>
      <DialogContent data-ocid="hr.edit.dialog">
        <DialogHeader>
          <DialogTitle>Edit Employee — {employee.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Full Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Employee name"
              data-ocid="hr.edit.name.input"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Role / Designation</Label>
            <Input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Loan Officer"
              data-ocid="hr.edit.role.input"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            data-ocid="hr.edit.cancel_button"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={updateEmployee.isPending || !name.trim() || !role.trim()}
            data-ocid="hr.edit.save_button"
          >
            {updateEmployee.isPending ? (
              <Loader2 size={14} className="animate-spin mr-1" />
            ) : null}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Delete Employee Button ──────────────────────────────────────────────────
function DeleteEmployeeButton({
  employee,
  empIndex,
}: {
  employee: EmpData;
  empIndex: number;
}) {
  const removeEmployee = useRemoveEmployee();

  const handleConfirm = async () => {
    try {
      await removeEmployee.mutateAsync(employee.id);
      toast.success("Employee removed");
    } catch {
      toast.error("Failed to remove employee");
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 text-xs text-destructive border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
          disabled={removeEmployee.isPending}
          data-ocid={`hr.delete_button.${empIndex}`}
        >
          {removeEmployee.isPending ? (
            <Loader2 size={13} className="animate-spin" />
          ) : (
            <Trash2 size={13} />
          )}
          Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent data-ocid={`hr.delete.dialog.${empIndex}`}>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove Employee</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to remove <strong>{employee.name}</strong>?
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-ocid={`hr.delete.cancel_button.${empIndex}`}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            data-ocid={`hr.delete.confirm_button.${empIndex}`}
          >
            Yes, Remove
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// ── Action Buttons Group ─────────────────────────────────────────────────────
function EmployeeActions({
  employee,
  empIndex,
  onShowDoc,
}: {
  employee: EmpData;
  empIndex: number;
  onShowDoc: (doc: DocState) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <EditEmployeeDialog employee={employee} />
      <DeleteEmployeeButton employee={employee} empIndex={empIndex} />
      <OfferLetterDialog
        employee={employee}
        empIndex={empIndex}
        onShowDoc={onShowDoc}
      />
      <JoiningLetterDialog
        employee={employee}
        empIndex={empIndex}
        onShowDoc={onShowDoc}
      />
      <SalarySlipDialog
        employee={employee}
        empIndex={empIndex}
        onShowDoc={onShowDoc}
      />
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function HrEmployees() {
  const { data: employees = [], isLoading } = useAllEmployees();
  const addEmployee = useAddEmployee();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [activeDoc, setActiveDoc] = useState<DocState | null>(null);

  const handleAdd = async () => {
    if (!name.trim() || !role.trim()) return;
    try {
      await addEmployee.mutateAsync({ name: name.trim(), role: role.trim() });
      toast.success("Employee added");
      setName("");
      setRole("");
      setOpen(false);
    } catch {
      toast.error("Failed to add employee");
    }
  };

  return (
    <>
      {activeDoc && (
        <DocumentViewer
          title={activeDoc.title}
          html={activeDoc.html}
          css={activeDoc.css}
          onClose={() => setActiveDoc(null)}
        />
      )}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="shadow-card border-border">
          <CardHeader className="flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-base font-semibold">
                HR & Employees
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {employees.length} employees on record
              </p>
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  data-ocid="hr.open_modal_button"
                  className="gap-1.5"
                >
                  <Plus size={14} /> Add Employee
                </Button>
              </DialogTrigger>
              <DialogContent data-ocid="hr.dialog">
                <DialogHeader>
                  <DialogTitle>Add New Employee</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="emp-name">Full Name</Label>
                    <Input
                      id="emp-name"
                      data-ocid="hr.input"
                      placeholder="e.g. Priya Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="emp-role">Role / Designation</Label>
                    <Input
                      id="emp-role"
                      data-ocid="hr.role.input"
                      placeholder="e.g. Loan Officer"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    data-ocid="hr.cancel_button"
                    onClick={() => setOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    data-ocid="hr.submit_button"
                    onClick={handleAdd}
                    disabled={addEmployee.isPending || !name || !role}
                  >
                    {addEmployee.isPending ? (
                      <Loader2 size={14} className="animate-spin mr-1" />
                    ) : null}
                    Add Employee
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2" data-ocid="hr.loading_state">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : employees.length === 0 ? (
              <div
                className="text-center py-10 text-muted-foreground"
                data-ocid="hr.empty_state"
              >
                No employees added yet
              </div>
            ) : (
              <>
                {/* Desktop table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/40">
                        <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                          #
                        </th>
                        <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                          Name
                        </th>
                        <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                          Role
                        </th>
                        <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {employees.map((emp, i) => (
                        <tr
                          // biome-ignore lint/suspicious/noArrayIndexKey: no stable id
                          key={i}
                          className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                          data-ocid={`hr.item.${i + 1}`}
                        >
                          <td className="py-3 px-3">
                            <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center text-primary">
                              <User size={13} />
                            </div>
                          </td>
                          <td className="py-3 px-3 font-medium">{emp.name}</td>
                          <td className="py-3 px-3">
                            <span className="inline-flex items-center gap-1 text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                              <Briefcase size={10} /> {emp.role}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <EmployeeActions
                              employee={emp}
                              empIndex={i + 1}
                              onShowDoc={setActiveDoc}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile card list */}
                <div className="space-y-3 md:hidden">
                  {employees.map((emp, i) => (
                    <div
                      // biome-ignore lint/suspicious/noArrayIndexKey: no stable id
                      key={i}
                      className="rounded-lg border border-border bg-muted/20 p-4"
                      data-ocid={`hr.item.${i + 1}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-primary flex-shrink-0">
                          <User size={16} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">
                            {emp.name}
                          </p>
                          <span className="inline-flex items-center gap-1 text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full mt-1">
                            <Briefcase size={10} /> {emp.role}
                          </span>
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t border-border flex flex-wrap items-center gap-1.5">
                        <span className="text-xs text-muted-foreground mr-1">
                          Actions:
                        </span>
                        <EmployeeActions
                          employee={emp}
                          empIndex={i + 1}
                          onShowDoc={setActiveDoc}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </>
  );
}
