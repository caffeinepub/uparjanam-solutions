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
import { Loader2, Phone, Plus, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useAddPartner, useAllPartners } from "../../hooks/useQueries";

export default function DsaPartners() {
  const { data: partners = [], isLoading } = useAllPartners();
  const addPartner = useAddPartner();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");

  const handleAdd = async () => {
    if (!name.trim() || !contact.trim()) return;
    try {
      await addPartner.mutateAsync({
        name: name.trim(),
        contact: contact.trim(),
      });
      toast.success("DSA Partner added");
      setName("");
      setContact("");
      setOpen(false);
    } catch {
      toast.error("Failed to add partner");
    }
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
              DSA Partners
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              {partners.length} registered partners
            </p>
          </div>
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
        </CardHeader>
        <CardContent>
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
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Phone size={11} /> {p.contact}
                    </p>
                  </div>
                  <span className="text-xs bg-secondary text-primary font-semibold px-2 py-0.5 rounded-full">
                    Active
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
