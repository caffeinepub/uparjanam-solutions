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
import { CalendarCheck, Clock, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAllEmployees,
  useAttendanceHistory,
  useMarkAttendance,
} from "../../hooks/useQueries";

export default function Attendance() {
  const { data: employees = [], isLoading: empLoading } = useAllEmployees();
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const selectedEmployee = selectedIdx !== null ? employees[selectedIdx] : null;
  const employeeId = selectedIdx !== null ? BigInt(selectedIdx) : null;

  const { data: history = [], isLoading: histLoading } =
    useAttendanceHistory(employeeId);
  const markAttendance = useMarkAttendance();

  const handleMark = async () => {
    if (employeeId === null) return;
    try {
      await markAttendance.mutateAsync(employeeId);
      toast.success(`Attendance marked for ${selectedEmployee?.name}`);
    } catch {
      toast.error("Failed to mark attendance");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      <Card className="shadow-card border-border">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold">
            Attendance Tracker
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Select an employee to view and mark attendance
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {empLoading ? (
            <Skeleton
              className="h-10 w-full"
              data-ocid="attendance.loading_state"
            />
          ) : (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Select
                value={selectedIdx !== null ? String(selectedIdx) : ""}
                onValueChange={(v) => setSelectedIdx(Number(v))}
              >
                <SelectTrigger
                  className="w-full sm:w-64"
                  data-ocid="attendance.select"
                >
                  <SelectValue placeholder="Select employee..." />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: no stable id
                    <SelectItem key={i} value={String(i)}>
                      {emp.name} &mdash; {emp.role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                data-ocid="attendance.mark.button"
                onClick={handleMark}
                disabled={employeeId === null || markAttendance.isPending}
                className="gap-1.5 w-full sm:w-auto"
              >
                {markAttendance.isPending ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <CalendarCheck size={14} />
                )}
                Mark Today&#39;s Attendance
              </Button>
            </div>
          )}

          {selectedEmployee && (
            <div className="mt-4">
              <div className="flex items-center gap-2 mb-3">
                <h3 className="text-sm font-semibold text-foreground">
                  {selectedEmployee.name}
                </h3>
                <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                  {selectedEmployee.role}
                </span>
              </div>
              {histLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : history.length === 0 ? (
                <div
                  className="text-center py-8 text-muted-foreground"
                  data-ocid="attendance.empty_state"
                >
                  No attendance records found
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground mb-2">
                    {history.length} attendance record(s)
                  </p>
                  {history
                    .slice()
                    .reverse()
                    .map((rec, i) => (
                      <div
                        // biome-ignore lint/suspicious/noArrayIndexKey: ordered list
                        key={i}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-muted/30 border border-border"
                        data-ocid={`attendance.item.${i + 1}`}
                      >
                        <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center text-primary flex-shrink-0">
                          <Clock size={13} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {new Date(
                              Number(rec.timestamp) / 1_000_000,
                            ).toLocaleDateString("en-IN", {
                              weekday: "short",
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(
                              Number(rec.timestamp) / 1_000_000,
                            ).toLocaleTimeString("en-IN")}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
