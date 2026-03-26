import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AccountingEntryType,
  InvoiceStatus,
  LoanStatus,
  type UserProfile,
} from "../backend.d";
import { useActor } from "./useActor";

export function useSummaryStats() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["summaryStats"],
    queryFn: () => actor!.getSummaryStats(),
    enabled: !!actor && !isFetching,
  });
}

export function useAllLoans() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["loans"],
    queryFn: () => actor!.getAllLoans(),
    enabled: !!actor && !isFetching,
  });
}

export function useAllPartners() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["partners"],
    queryFn: () => actor!.getAllPartners(),
    enabled: !!actor && !isFetching,
  });
}

export function useAllEmployees() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["employees"],
    queryFn: () => actor!.getAllEmployees(),
    enabled: !!actor && !isFetching,
  });
}

export function useAllInvoices() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["invoices"],
    queryFn: () => actor!.getAllInvoices(),
    enabled: !!actor && !isFetching,
  });
}

export function useAttendanceHistory(employeeId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["attendance", employeeId?.toString()],
    queryFn: () => actor!.getAttendanceHistory(employeeId!),
    enabled: !!actor && !isFetching && employeeId !== null,
  });
}

export function useCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: () => actor!.isCallerAdmin(),
    enabled: !!actor && !isFetching,
  });
}

export function useCreateLoan() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ name, amount }: { name: string; amount: number }) =>
      actor!.createLoanApplication(name, amount),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["loans"] });
      qc.invalidateQueries({ queryKey: ["summaryStats"] });
    },
  });
}

export function useUpdateLoanStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: bigint; status: LoanStatus }) =>
      actor!.updateLoanStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["loans"] }),
  });
}

export function useAddPartner() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ name, contact }: { name: string; contact: string }) =>
      actor!.addDsaPartner(name, contact),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["partners"] });
      qc.invalidateQueries({ queryKey: ["summaryStats"] });
    },
  });
}

export function useAddEmployee() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ name, role }: { name: string; role: string }) =>
      actor!.addEmployee(name, role),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["employees"] });
      qc.invalidateQueries({ queryKey: ["summaryStats"] });
    },
  });
}

export function useMarkAttendance() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (employeeId: bigint) => actor!.markAttendance(employeeId),
    onSuccess: (_d, employeeId) =>
      qc.invalidateQueries({ queryKey: ["attendance", employeeId.toString()] }),
  });
}

export function useCreateInvoice() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      clientName,
      amount,
    }: { clientName: string; amount: number }) =>
      actor!.createInvoice(clientName, amount),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["invoices"] });
      qc.invalidateQueries({ queryKey: ["summaryStats"] });
    },
  });
}

export function useUpdateInvoiceStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: bigint; status: InvoiceStatus }) =>
      actor!.updateInvoiceStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["invoices"] }),
  });
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (profile: UserProfile) => actor!.saveCallerUserProfile(profile),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["currentUserProfile"] }),
  });
}

export function useAllAccountEntries() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["accountEntries"],
    queryFn: () => actor!.getAllAccountEntries(),
    enabled: !!actor && !isFetching,
  });
}

export function useAccountingSummary() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["accountingSummary"],
    queryFn: () => actor!.getAccountingSummary(),
    enabled: !!actor && !isFetching,
  });
}

export function useCreateAccountEntry() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      title,
      description,
      amount,
      entryType,
      category,
    }: {
      title: string;
      description: string;
      amount: number;
      entryType: AccountingEntryType;
      category: string;
    }) =>
      actor!.createAccountEntry(
        title,
        description,
        amount,
        entryType,
        category,
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["accountEntries"] });
      qc.invalidateQueries({ queryKey: ["accountingSummary"] });
      qc.invalidateQueries({ queryKey: ["summaryStats"] });
    },
  });
}

export { LoanStatus, InvoiceStatus, AccountingEntryType };
