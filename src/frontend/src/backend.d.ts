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
    name: string;
}
export interface LoanApplication {
    id: bigint;
    status: LoanStatus;
    applicantName: string;
    amount: number;
}
export interface Invoice {
    id: bigint;
    status: InvoiceStatus;
    clientName: string;
    amount: number;
}
export interface Employee {
    name: string;
    role: string;
}
export interface AttendanceRecord {
    employeeId: bigint;
    timestamp: bigint;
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
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addDsaPartner(name: string, contact: string): Promise<bigint>;
    addEmployee(name: string, role: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createAccountEntry(title: string, description: string, amount: number, entryType: AccountingEntryType, category: string): Promise<bigint>;
    createInvoice(clientName: string, amount: number): Promise<bigint>;
    createLoanApplication(applicantName: string, amount: number): Promise<bigint>;
    getAccountingSummary(): Promise<AccountingSummary>;
    getAllAccountEntries(): Promise<Array<AccountEntry>>;
    getAllEmployees(): Promise<Array<Employee>>;
    getAllInvoices(): Promise<Array<Invoice>>;
    getAllLoans(): Promise<Array<LoanApplication>>;
    getAllPartners(): Promise<Array<DsaPartner>>;
    getAttendanceHistory(employeeId: bigint): Promise<Array<AttendanceRecord>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getSummaryStats(): Promise<SummaryStats>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    markAttendance(employeeId: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateInvoiceStatus(invoiceId: bigint, status: InvoiceStatus): Promise<void>;
    updateLoanStatus(loanId: bigint, status: LoanStatus): Promise<void>;
}
