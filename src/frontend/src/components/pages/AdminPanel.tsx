import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Loader2, Shield, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { UserRole } from "../../backend.d";
import {
  useAllUsers,
  useAssignUserRole,
  useClaimAdminIfNoneExists,
  useIsAdmin,
} from "../../hooks/useQueries";

function roleBadgeVariant(role: UserRole) {
  if (role === UserRole.admin)
    return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
  if (role === UserRole.user)
    return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
  return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
}

export default function AdminPanel() {
  const { data: isAdmin, isLoading: isAdminLoading } = useIsAdmin();
  const { data: users = [], isLoading: usersLoading } = useAllUsers();
  const assignRole = useAssignUserRole();
  const claimAdmin = useClaimAdminIfNoneExists();

  const handleRoleChange = async (principal: any, newRole: string) => {
    try {
      await assignRole.mutateAsync({
        user: principal,
        role: newRole as UserRole,
      });
      toast.success("Role updated successfully");
    } catch {
      toast.error("Failed to update role");
    }
  };

  const handleClaimAdmin = async () => {
    try {
      const result = await claimAdmin.mutateAsync();
      if (result) {
        toast.success("Admin access claimed! Please refresh.");
      } else {
        toast.error("No admin slot available — contact an existing admin.");
      }
    } catch {
      toast.error("No admin slot available — contact an existing admin.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      {/* Claim Admin Access Section — shown when not admin */}
      {!isAdminLoading && !isAdmin && (
        <Card
          className="border-2 border-primary/30 bg-primary/5 shadow-card"
          data-ocid="admin.claim.card"
        >
          <CardHeader className="flex-row items-center gap-3 pb-3">
            <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center text-primary flex-shrink-0">
              <ShieldCheck size={18} />
            </div>
            <div>
              <CardTitle className="text-base font-semibold">
                Claim Admin Access
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                Bootstrap Access — first user setup
              </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              If you are the first user and no admin exists yet, click below to
              claim admin access.
            </p>
            <Button
              onClick={handleClaimAdmin}
              disabled={claimAdmin.isPending}
              className="gap-2"
              data-ocid="admin.claim.primary_button"
            >
              {claimAdmin.isPending ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <ShieldCheck size={14} />
              )}
              {claimAdmin.isPending ? "Claiming..." : "Claim Admin Access"}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Warning Banner */}
      {!isAdminLoading && !isAdmin && (
        <div
          className="flex items-center gap-3 px-4 py-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 dark:bg-amber-900/20 dark:border-amber-700 dark:text-amber-300"
          data-ocid="admin.error_state"
        >
          <AlertTriangle size={18} className="flex-shrink-0" />
          <p className="text-sm font-medium">
            Admin access required to manage users and roles
          </p>
        </div>
      )}

      <Card className="shadow-card border-border">
        <CardHeader className="flex-row items-center gap-3 pb-4">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
            <Shield size={18} />
          </div>
          <div>
            <CardTitle className="text-base font-semibold">
              Admin Panel
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Manage user roles and permissions
            </p>
          </div>
        </CardHeader>

        <CardContent>
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-foreground">
              Users &amp; Roles
            </h3>
            <p className="text-xs text-muted-foreground">
              Assign or change roles for registered users
            </p>
          </div>

          {usersLoading ? (
            <div className="space-y-2" data-ocid="admin.loading_state">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : users.length === 0 ? (
            <div
              className="text-center py-10 text-muted-foreground text-sm"
              data-ocid="admin.empty_state"
            >
              No users found
            </div>
          ) : (
            <div className="space-y-2">
              {users.map(([principal, role], i) => (
                <div
                  // biome-ignore lint/suspicious/noArrayIndexKey: no stable id
                  key={i}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg border border-border bg-muted/20 hover:bg-muted/30 transition-colors"
                  data-ocid={`admin.item.${i + 1}`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-mono text-foreground truncate">
                      {principal.toString().slice(0, 20)}…
                      {principal.toString().slice(-8)}
                    </p>
                    <span
                      className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full mt-1 ${roleBadgeVariant(role)}`}
                    >
                      {role}
                    </span>
                  </div>
                  <Select
                    defaultValue={role}
                    onValueChange={(val) => handleRoleChange(principal, val)}
                    disabled={!isAdmin || assignRole.isPending}
                  >
                    <SelectTrigger
                      className="w-28 h-8 text-xs"
                      data-ocid={`admin.select.${i + 1}`}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={UserRole.admin}>Admin</SelectItem>
                      <SelectItem value={UserRole.user}>User</SelectItem>
                      <SelectItem value={UserRole.guest}>Guest</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
