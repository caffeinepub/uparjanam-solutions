import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface AccountingSummary {
    entryCount: bigint;
    totalIncome: number;
    totalExpenses: number;
    netBalance: number;
}
export interface SummaryStats {
    employeeCount: bigint;
    invoiceCount: bigint;
    partnerCount: bigint;
    loanCount: bigint;
    accountingEntryCount: bigint;
    connectorCount: bigint;
}
export interface Invoice {
    id: bigint;
    status: InvoiceStatus;
    clientName: string;
    amount: number;
}
export interface AccountEntry {
    id: bigint;
    title: string;
    entryType: AccountingEntryType;
    description: string;
    timestamp: bigint;
    category: string;
    amount: number;
}
export interface DsaPartner {
    contact: string;
    dsaCode: string;
    name: string;
}
export interface DsaConnector {
    id: bigint;
    contact: string;
    commissionSlabs: string;
    name: string;
    commissionPct: number;
    commissionType: string;
    connectorCode: string;
}
export interface DsaPayoutRecord {
    id: bigint;
    status: PayoutStatus;
    month: string;
    connectorId: bigint;
    amount: number;
}
export interface LoanApplication {
    id: bigint;
    status: LoanStatus;
    applicantName: string;
    amount: number;
}
export interface AttendanceRecord {
    employeeId: bigint;
    timestamp: bigint;
}
export interface Employee {
    id: bigint;
    name: string;
    role: string;
}
export interface UserProfile {
    name: string;
    email: string;
    department: string;
}
export enum AccountingEntryType {
    expense = "expense",
    income = "income"
}
export enum InvoiceStatus {
    paid = "paid",
    unpaid = "unpaid"
}
export enum LoanStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum PayoutStatus {
    pending = "pending",
    paid = "paid"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addDsaConnector(name: string, contact: string, commissionType: string, commissionPct: number, commissionSlabs: string): Promise<bigint>;
    addDsaPartner(name: string, contact: string): Promise<bigint>;
    addEmployee(name: string, role: string): Promise<bigint>;
    addPayoutRecord(connectorId: bigint, amount: number, month: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    claimAdminIfNoneExists(): Promise<boolean>;
    createAccountEntry(title: string, description: string, amount: number, entryType: AccountingEntryType, category: string): Promise<bigint>;
    createInvoice(clientName: string, amount: number): Promise<bigint>;
    createLoanApplication(applicantName: string, amount: number): Promise<bigint>;
    getAccountingSummary(): Promise<AccountingSummary>;
    getAllAccountEntries(): Promise<Array<AccountEntry>>;
    getAllConnectors(): Promise<Array<DsaConnector>>;
    getAllEmployees(): Promise<Array<Employee>>;
    getAllInvoices(): Promise<Array<Invoice>>;
    getAllLoans(): Promise<Array<LoanApplication>>;
    getAllPartners(): Promise<Array<DsaPartner>>;
    getAllPayouts(): Promise<Array<DsaPayoutRecord>>;
    getAllUsers(): Promise<Array<[Principal, UserRole]>>;
    getAttendanceHistory(employeeId: bigint): Promise<Array<AttendanceRecord>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getSummaryStats(): Promise<SummaryStats>;
    getUserProfile(arg0: {
        user: Principal;
    }): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    markAttendance(employeeId: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateDsaConnector(id: bigint, name: string, contact: string, commissionType: string, commissionPct: number, commissionSlabs: string): Promise<void>;
    updateEmployee(id: bigint, name: string, role: string): Promise<void>;
    removeEmployee(id: bigint): Promise<void>;
    updateInvoiceStatus(invoiceId: bigint, status: InvoiceStatus): Promise<void>;
    updateLoanStatus(loanId: bigint, status: LoanStatus): Promise<void>;
    updatePayoutStatus(id: bigint, status: PayoutStatus): Promise<void>;
}
