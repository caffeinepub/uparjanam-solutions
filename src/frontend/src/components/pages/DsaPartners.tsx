import { Badge } from "@/components/ui/badge";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  CheckCircle2,
  Clock,
  IndianRupee,
  Loader2,
  Pencil,
  Phone,
  Plus,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { PayoutStatus } from "../../backend.d";
import {
  useAddConnector,
  useAddPartner,
  useAddPayout,
  useAllConnectors,
  useAllPartners,
  useAllPayouts,
  useIsAdmin,
  useUpdateConnector,
  useUpdatePayoutStatus,
} from "../../hooks/useQueries";

type CommissionSlab = { min: number; max: number; rate: number };

function parseSlabs(raw: string): CommissionSlab[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore
  }
  return [];
}

// ── Slab Editor ───────────────────────────────────────────────────────────────
function SlabEditor({
  slabs,
  onChange,
}: {
  slabs: CommissionSlab[];
  onChange: (slabs: CommissionSlab[]) => void;
}) {
  const addSlab = () => onChange([...slabs, { min: 0, max: 0, rate: 0 }]);

  const removeSlab = (idx: number) =>
    onChange(slabs.filter((_, i) => i !== idx));

  const updateSlab = (
    idx: number,
    field: keyof CommissionSlab,
    value: string,
  ) => {
    const updated = slabs.map((s, i) =>
      i === idx ? { ...s, [field]: Number(value) } : s,
    );
    onChange(updated);
  };

  return (
    <div className="space-y-2">
      {slabs.length > 0 && (
        <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-1 text-xs font-medium text-muted-foreground px-1">
          <span>Min (₹)</span>
          <span>Max (₹)</span>
          <span>Rate (%)</span>
          <span />
        </div>
      )}
      {slabs.map((slab, idx) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: dynamic list
          key={idx}
          className="grid grid-cols-[1fr_1fr_1fr_auto] gap-1 items-center"
        >
          <Input
            type="number"
            placeholder="Min"
            value={slab.min}
            onChange={(e) => updateSlab(idx, "min", e.target.value)}
            className="h-8 text-xs"
          />
          <Input
            type="number"
            placeholder="Max"
            value={slab.max}
            onChange={(e) => updateSlab(idx, "max", e.target.value)}
            className="h-8 text-xs"
          />
          <Input
            type="number"
            placeholder="Rate"
            value={slab.rate}
            onChange={(e) => updateSlab(idx, "rate", e.target.value)}
            className="h-8 text-xs"
          />
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
            onClick={() => removeSlab(idx)}
          >
            <Trash2 size={13} />
          </Button>
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        className="w-full h-8 text-xs gap-1"
        onClick={addSlab}
      >
        <Plus size={12} /> Add Slab
      </Button>
    </div>
  );
}

// ── Commission Type Toggle ────────────────────────────────────────────────────
function CommissionFields({
  commissionType,
  setCommissionType,
  fixedAmount,
  setFixedAmount,
  slabs,
  setSlabs,
}: {
  commissionType: "fixed" | "slab";
  setCommissionType: (t: "fixed" | "slab") => void;
  fixedAmount: string;
  setFixedAmount: (v: string) => void;
  slabs: CommissionSlab[];
  setSlabs: (s: CommissionSlab[]) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label>Commission Type</Label>
        <div className="flex gap-2">
          <Button
            type="button"
            variant={commissionType === "fixed" ? "default" : "outline"}
            size="sm"
            className="flex-1 h-8 text-xs"
            onClick={() => setCommissionType("fixed")}
          >
            Fixed
          </Button>
          <Button
            type="button"
            variant={commissionType === "slab" ? "default" : "outline"}
            size="sm"
            className="flex-1 h-8 text-xs"
            onClick={() => setCommissionType("slab")}
          >
            Slab-wise
          </Button>
        </div>
      </div>
      {commissionType === "fixed" ? (
        <div className="space-y-1.5">
          <Label>Fixed Amount (₹)</Label>
          <Input
            type="number"
            placeholder="e.g. 500"
            value={fixedAmount}
            onChange={(e) => setFixedAmount(e.target.value)}
          />
        </div>
      ) : (
        <div className="space-y-1.5">
          <Label>Commission Slabs</Label>
          <SlabEditor slabs={slabs} onChange={setSlabs} />
        </div>
      )}
    </div>
  );
}

// ── Partners Tab ─────────────────────────────────────────────────────────────
function PartnersTab() {
  const { data: partners = [], isLoading } = useAllPartners();
  const addPartner = useAddPartner();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [commissionType, setCommissionType] = useState<"fixed" | "slab">(
    "fixed",
  );
  const [fixedAmount, setFixedAmount] = useState("");
  const [slabs, setSlabs] = useState<CommissionSlab[]>([]);

  const handleAdd = async () => {
    if (!name.trim() || !contact.trim()) return;
    try {
      let commissionStr = "";
      if (commissionType === "fixed" && fixedAmount) {
        commissionStr = `  || Fixed: ₹${fixedAmount}`;
      } else if (commissionType === "slab" && slabs.length > 0) {
        commissionStr = ` || Slab: ${slabs.map((s) => `${s.min}-${s.max}@${s.rate}%`).join(", ")}`;
      }
      await addPartner.mutateAsync({
        name: name.trim(),
        contact: `${contact.trim()}${commissionStr}`,
      });
      toast.success("DSA Partner added");
      setName("");
      setContact("");
      setCommissionType("fixed");
      setFixedAmount("");
      setSlabs([]);
      setOpen(false);
    } catch {
      toast.error("Failed to add partner");
    }
  };

  const previewCode = `DSA-${String(partners.length + 1).padStart(4, "0")}`;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-muted-foreground">
          {partners.length} registered partners
        </p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              data-ocid="partners.open_modal_button"
              className="gap-1.5"
            >
              <Plus size={14} /> Add Partner
            </Button>
          </DialogTrigger>
          <DialogContent data-ocid="partners.dialog">
            <DialogHeader>
              <DialogTitle>Add DSA Partner</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="partner-name">Partner Name</Label>
                <Input
                  id="partner-name"
                  data-ocid="partners.input"
                  placeholder="e.g. Priya Finance"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="partner-contact">Contact Info</Label>
                <Input
                  id="partner-contact"
                  data-ocid="partners.contact.input"
                  placeholder="e.g. +91 98765 43210"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />
              </div>
              <CommissionFields
                commissionType={commissionType}
                setCommissionType={setCommissionType}
                fixedAmount={fixedAmount}
                setFixedAmount={setFixedAmount}
                slabs={slabs}
                setSlabs={setSlabs}
              />
              <div className="space-y-1.5">
                <Label>DSA Code (auto-generated)</Label>
                <Input
                  value={previewCode}
                  disabled
                  className="bg-muted text-muted-foreground font-mono text-sm cursor-not-allowed"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                data-ocid="partners.cancel_button"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button
                data-ocid="partners.submit_button"
                onClick={handleAdd}
                disabled={addPartner.isPending || !name || !contact}
              >
                {addPartner.isPending ? (
                  <Loader2 size={14} className="animate-spin mr-1" />
                ) : null}
                Add Partner
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-2" data-ocid="partners.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : partners.length === 0 ? (
        <div
          className="text-center py-10 text-muted-foreground"
          data-ocid="partners.empty_state"
        >
          No DSA partners added yet
        </div>
      ) : (
        <div className="space-y-2">
          {partners.map((p, i) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: no stable id
              key={i}
              className="flex items-center gap-4 px-4 py-3 rounded-lg border border-border bg-muted/20 hover:bg-muted/40 transition-colors"
              data-ocid={`partners.item.${i + 1}`}
            >
              <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-primary flex-shrink-0">
                <TrendingUp size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  {p.name}
                </p>
                {(() => {
                  const [contactNum, commInfo] = p.contact.split(" || ");
                  return (
                    <>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Phone size={11} /> {contactNum}
                      </p>
                      {commInfo && (
                        <p className="text-xs text-muted-foreground">
                          {commInfo}
                        </p>
                      )}
                    </>
                  );
                })()}
              </div>
              <span className="text-xs font-mono font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-0.5 rounded-full">
                {p.dsaCode}
              </span>
              <span className="text-xs bg-secondary text-primary font-semibold px-2 py-0.5 rounded-full">
                Active
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Edit Connector Dialog ─────────────────────────────────────────────────────
function EditConnectorDialog({
  connector,
  arrayIndex,
}: {
  connector: {
    id: bigint;
    name: string;
    contact: string;
    commissionPct: number;
    commissionType: string;
    commissionSlabs: string;
  };
  arrayIndex: number;
}) {
  const updateConnector = useUpdateConnector();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(connector.name);
  const [contact, setContact] = useState(connector.contact);
  const [commissionType, setCommissionType] = useState<"fixed" | "slab">(
    connector.commissionType === "slab" ? "slab" : "fixed",
  );
  const [fixedAmount, setFixedAmount] = useState(
    connector.commissionType === "fixed" ? String(connector.commissionPct) : "",
  );
  const [slabs, setSlabs] = useState<CommissionSlab[]>(
    connector.commissionType === "slab"
      ? parseSlabs(connector.commissionSlabs)
      : [],
  );

  const handleOpen = (val: boolean) => {
    if (val) {
      setName(connector.name);
      setContact(connector.contact);
      const type = connector.commissionType === "slab" ? "slab" : "fixed";
      setCommissionType(type);
      setFixedAmount(type === "fixed" ? String(connector.commissionPct) : "");
      setSlabs(type === "slab" ? parseSlabs(connector.commissionSlabs) : []);
    }
    setOpen(val);
  };

  const handleSave = async () => {
    if (!name.trim() || !contact.trim()) return;
    if (commissionType === "fixed" && !fixedAmount) return;
    try {
      await updateConnector.mutateAsync({
        id: connector.id,
        name: name.trim(),
        contact: contact.trim(),
        commissionType,
        commissionPct: commissionType === "fixed" ? Number(fixedAmount) : 0,
        commissionSlabs:
          commissionType === "slab" ? JSON.stringify(slabs) : "[]",
      });
      toast.success("Connector updated");
      setOpen(false);
    } catch {
      toast.error("Failed to update connector");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-1 text-xs"
          data-ocid={`connectors.edit_button.${arrayIndex + 1}`}
        >
          <Pencil size={12} />
        </Button>
      </DialogTrigger>
      <DialogContent data-ocid={`connectors.edit.dialog.${arrayIndex + 1}`}>
        <DialogHeader>
          <DialogTitle>Edit Connector</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              data-ocid={`connectors.edit.input.${arrayIndex + 1}`}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Contact</Label>
            <Input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
            />
          </div>
          <CommissionFields
            commissionType={commissionType}
            setCommissionType={setCommissionType}
            fixedAmount={fixedAmount}
            setFixedAmount={setFixedAmount}
            slabs={slabs}
            setSlabs={setSlabs}
          />
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            data-ocid={`connectors.edit.cancel_button.${arrayIndex + 1}`}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={updateConnector.isPending}
            data-ocid={`connectors.edit.save_button.${arrayIndex + 1}`}
          >
            {updateConnector.isPending ? (
              <Loader2 size={14} className="animate-spin mr-1" />
            ) : null}
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Connectors Tab ────────────────────────────────────────────────────────────
function ConnectorsTab() {
  const { data: connectors = [], isLoading } = useAllConnectors();
  const addConnector = useAddConnector();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [commissionType, setCommissionType] = useState<"fixed" | "slab">(
    "fixed",
  );
  const [fixedAmount, setFixedAmount] = useState("");
  const [slabs, setSlabs] = useState<CommissionSlab[]>([]);

  const handleAdd = async () => {
    if (!name.trim() || !contact.trim()) return;
    if (commissionType === "fixed" && !fixedAmount) return;
    try {
      await addConnector.mutateAsync({
        name: name.trim(),
        contact: contact.trim(),
        commissionType,
        commissionPct: commissionType === "fixed" ? Number(fixedAmount) : 0,
        commissionSlabs:
          commissionType === "slab" ? JSON.stringify(slabs) : "[]",
      });
      toast.success("Connector added");
      setName("");
      setContact("");
      setCommissionType("fixed");
      setFixedAmount("");
      setSlabs([]);
      setOpen(false);
    } catch {
      toast.error("Failed to add connector");
    }
  };

  const isAddDisabled =
    addConnector.isPending ||
    !name ||
    !contact ||
    (commissionType === "fixed" && !fixedAmount) ||
    (commissionType === "slab" && slabs.length === 0);

  const previewCode = `CON-${String(connectors.length + 1).padStart(4, "0")}`;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-muted-foreground">
          {connectors.length} connectors
        </p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              data-ocid="connectors.open_modal_button"
              className="gap-1.5"
            >
              <Plus size={14} /> Add Connector
            </Button>
          </DialogTrigger>
          <DialogContent data-ocid="connectors.dialog">
            <DialogHeader>
              <DialogTitle>Add DSA Connector</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label>Name</Label>
                <Input
                  data-ocid="connectors.input"
                  placeholder="Connector name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Contact</Label>
                <Input
                  placeholder="+91 xxxxx xxxxx"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />
              </div>
              <CommissionFields
                commissionType={commissionType}
                setCommissionType={setCommissionType}
                fixedAmount={fixedAmount}
                setFixedAmount={setFixedAmount}
                slabs={slabs}
                setSlabs={setSlabs}
              />
              <div className="space-y-1.5">
                <Label>Connector Code (auto-generated)</Label>
                <Input
                  value={previewCode}
                  disabled
                  className="bg-muted text-muted-foreground font-mono text-sm cursor-not-allowed"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                data-ocid="connectors.cancel_button"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button
                data-ocid="connectors.submit_button"
                onClick={handleAdd}
                disabled={isAddDisabled}
              >
                {addConnector.isPending ? (
                  <Loader2 size={14} className="animate-spin mr-1" />
                ) : null}
                Add Connector
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-2" data-ocid="connectors.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : connectors.length === 0 ? (
        <div
          className="text-center py-10 text-muted-foreground"
          data-ocid="connectors.empty_state"
        >
          No connectors added yet
        </div>
      ) : (
        <div className="space-y-2">
          {connectors.map((c, i) => {
            const slabData = parseSlabs(c.commissionSlabs);
            return (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: stable enough
                key={i}
                className="flex items-center gap-3 px-4 py-3 rounded-lg border border-border bg-muted/20 hover:bg-muted/40 transition-colors"
                data-ocid={`connectors.item.${i + 1}`}
              >
                <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-primary flex-shrink-0">
                  <Users size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {c.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    <Phone size={10} className="inline mr-0.5" />
                    {c.contact}
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 px-2 py-0.5 rounded-full">
                  {c.connectorCode}
                </span>
                {c.commissionType === "fixed" ? (
                  <span className="text-xs font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                    Fixed ₹{c.commissionPct.toLocaleString("en-IN")}
                  </span>
                ) : (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 px-2 py-0.5 rounded-full cursor-default">
                          Slab-wise ({slabData.length})
                        </span>
                      </TooltipTrigger>
                      <TooltipContent className="text-xs max-w-[200px]">
                        {slabData.length === 0 ? (
                          <p>No slabs defined</p>
                        ) : (
                          slabData.map((s, si) => (
                            <p
                              // biome-ignore lint/suspicious/noArrayIndexKey: tooltip list
                              key={si}
                            >
                              ₹{s.min}–₹{s.max}: {s.rate}%
                            </p>
                          ))
                        )}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
                <EditConnectorDialog connector={c} arrayIndex={i} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Payouts Tab ───────────────────────────────────────────────────────────────
function PayoutsTab() {
  const { data: isAdmin } = useIsAdmin();
  const { data: connectors = [] } = useAllConnectors();
  const { data: payouts = [], isLoading } = useAllPayouts();
  const addPayout = useAddPayout();
  const updateStatus = useUpdatePayoutStatus();

  const [open, setOpen] = useState(false);
  const [connectorIndex, setConnectorIndex] = useState("");
  const [month, setMonth] = useState("");
  const [amount, setAmount] = useState("");

  const totalPaid = payouts
    .filter((p) => p.status === PayoutStatus.paid)
    .reduce((sum, p) => sum + Number(p.amount), 0);
  const totalPending = payouts
    .filter((p) => p.status === PayoutStatus.pending)
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const handleAdd = async () => {
    if (!connectorIndex || !month.trim() || !amount) return;
    try {
      await addPayout.mutateAsync({
        connectorId: BigInt(connectorIndex),
        amount: Number(amount),
        month: month.trim(),
      });
      toast.success("Payout record added");
      setConnectorIndex("");
      setMonth("");
      setAmount("");
      setOpen(false);
    } catch {
      toast.error("Failed to add payout");
    }
  };

  const handleMarkPaid = async (id: bigint) => {
    try {
      await updateStatus.mutateAsync({ id, status: PayoutStatus.paid });
      toast.success("Marked as paid");
    } catch {
      toast.error("Failed to update status");
    }
  };

  return (
    <div>
      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg border border-border bg-green-50 dark:bg-green-900/10">
          <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-700 dark:text-green-400 flex-shrink-0">
            <Wallet size={15} />
          </div>
          <div>
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
              Total Paid
            </p>
            <p className="text-sm font-bold text-green-700 dark:text-green-400">
              ₹{totalPaid.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg border border-border bg-amber-50 dark:bg-amber-900/10">
          <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-700 dark:text-amber-400 flex-shrink-0">
            <IndianRupee size={15} />
          </div>
          <div>
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
              Total Pending
            </p>
            <p className="text-sm font-bold text-amber-700 dark:text-amber-400">
              ₹{totalPending.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-muted-foreground">
          {payouts.length} payout records
        </p>
        {isAdmin && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button
                size="sm"
                data-ocid="payouts.open_modal_button"
                className="gap-1.5"
              >
                <Plus size={14} /> Add Payout
              </Button>
            </DialogTrigger>
            <DialogContent data-ocid="payouts.dialog">
              <DialogHeader>
                <DialogTitle>Add Payout Record</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="space-y-1.5">
                  <Label>Connector</Label>
                  <Select
                    value={connectorIndex}
                    onValueChange={setConnectorIndex}
                  >
                    <SelectTrigger data-ocid="payouts.select">
                      <SelectValue placeholder="Select connector" />
                    </SelectTrigger>
                    <SelectContent>
                      {connectors.map((c, i) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: no stable id
                        <SelectItem key={i} value={String(i)}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Month</Label>
                  <Input
                    data-ocid="payouts.input"
                    placeholder="e.g. Jan 2026"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Amount (₹)</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  data-ocid="payouts.cancel_button"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  data-ocid="payouts.submit_button"
                  onClick={handleAdd}
                  disabled={
                    addPayout.isPending || !connectorIndex || !month || !amount
                  }
                >
                  {addPayout.isPending ? (
                    <Loader2 size={14} className="animate-spin mr-1" />
                  ) : null}
                  Add Payout
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-2" data-ocid="payouts.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : payouts.length === 0 ? (
        <div
          className="text-center py-10 text-muted-foreground"
          data-ocid="payouts.empty_state"
        >
          No payout records yet
        </div>
      ) : (
        <div className="space-y-2">
          {payouts.map((p, i) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: stable enough
              key={i}
              className="flex items-center gap-3 px-4 py-3 rounded-lg border border-border bg-muted/20 hover:bg-muted/40 transition-colors"
              data-ocid={`payouts.item.${i + 1}`}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  {connectors[Number(p.connectorId)]?.name ??
                    `Connector #${p.connectorId}`}
                </p>
                <p className="text-xs text-muted-foreground">{p.month}</p>
              </div>
              <span className="text-sm font-semibold">
                ₹{Number(p.amount).toLocaleString("en-IN")}
              </span>
              {p.status === PayoutStatus.paid ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                  <CheckCircle2 size={11} /> Paid
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
                  <Clock size={11} /> Pending
                </span>
              )}
              {p.status !== PayoutStatus.paid && isAdmin && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs h-7"
                  onClick={() => handleMarkPaid(p.id)}
                  disabled={updateStatus.isPending}
                  data-ocid={`payouts.primary_button.${i + 1}`}
                >
                  Mark Paid
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function DsaPartners() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="shadow-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">
            DSA Partners & Payout System
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Manage partners, sub-connectors, and commission payouts
          </p>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="partners">
            <TabsList className="mb-4">
              <TabsTrigger value="partners" data-ocid="dsa.partners.tab">
                Partners
              </TabsTrigger>
              <TabsTrigger value="connectors" data-ocid="dsa.connectors.tab">
                Connectors
              </TabsTrigger>
              <TabsTrigger value="payouts" data-ocid="dsa.payouts.tab">
                Payouts
              </TabsTrigger>
            </TabsList>
            <TabsContent value="partners">
              <PartnersTab />
            </TabsContent>
            <TabsContent value="connectors">
              <ConnectorsTab />
            </TabsContent>
            <TabsContent value="payouts">
              <PayoutsTab />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </motion.div>
  );
}
