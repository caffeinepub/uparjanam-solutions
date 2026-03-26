import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useSaveUserProfile } from "../hooks/useQueries";

interface ProfileSetupProps {
  open: boolean;
}

export default function ProfileSetup({ open }: ProfileSetupProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const save = useSaveUserProfile();

  const handleSave = async () => {
    if (!name.trim()) return;
    try {
      await save.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        department: department.trim(),
      });
      toast.success("Profile saved!");
    } catch {
      toast.error("Failed to save profile");
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent data-ocid="profile.dialog" className="[&>button]:hidden">
        <DialogHeader>
          <DialogTitle>Welcome to Uparjanam Solutions</DialogTitle>
          <p className="text-sm text-muted-foreground">
            Please set up your profile to continue.
          </p>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="p-name">Full Name *</Label>
            <Input
              id="p-name"
              data-ocid="profile.input"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-email">Email</Label>
            <Input
              id="p-email"
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-dept">Department</Label>
            <Input
              id="p-dept"
              placeholder="e.g. Operations"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            data-ocid="profile.submit_button"
            onClick={handleSave}
            disabled={save.isPending || !name}
          >
            {save.isPending ? (
              <Loader2 size={14} className="animate-spin mr-1" />
            ) : null}
            Save Profile
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
