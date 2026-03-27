import Array "mo:core/Array";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Float "mo:core/Float";

import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";


// Data migration on upgrade via with-clause

actor {
  module LoanApplication {
    public func compare(a : LoanApplication, b : LoanApplication) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  module DsaPartner {
    public func compare(a : DsaPartner, b : DsaPartner) : Order.Order {
      Text.compare(a.name, b.name);
    };
  };

  module Employee {
    public func compare(a : Employee, b : Employee) : Order.Order {
      Text.compare(a.name, b.name);
    };
  };

  module AttendanceRecord {
    public func compare(a : AttendanceRecord, b : AttendanceRecord) : Order.Order {
      Int.compare(a.timestamp, b.timestamp);
    };
  };

  module Invoice {
    public func compare(a : Invoice, b : Invoice) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  module AccountEntry {
    public func compare(a : AccountEntry, b : AccountEntry) : Order.Order {
      // Sort by timestamp descending (most recent first)
      Int.compare(b.timestamp, a.timestamp);
    };
  };

  module DsaConnector {
    public func compare(a : DsaConnector, b : DsaConnector) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  module DsaPayoutRecord {
    public func compare(a : DsaPayoutRecord, b : DsaPayoutRecord) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  type LoanStatus = { #pending; #approved; #rejected };
  type InvoiceStatus = { #unpaid; #paid };
  type AccountingEntryType = { #income; #expense };

  type DsaPartner = {
    name : Text;
    contact : Text;
    dsaCode : Text;
  };

  type Employee = {
    id : Nat;
    name : Text;
    role : Text;
  };

  type AttendanceRecord = {
    employeeId : Nat;
    timestamp : Int;
  };

  type LoanApplication = {
    id : Nat;
    applicantName : Text;
    amount : Float;
    status : LoanStatus;
  };

  type Invoice = {
    id : Nat;
    clientName : Text;
    amount : Float;
    status : InvoiceStatus;
  };

  type AccountEntry = {
    id : Nat;
    title : Text;
    description : Text;
    amount : Float;
    entryType : AccountingEntryType;
    category : Text;
    timestamp : Int;
  };

  type DsaConnector = {
    id : Nat;
    name : Text;
    contact : Text;
    commissionType : Text;
    commissionPct : Float;
    commissionSlabs : Text;
    connectorCode : Text;
  };

  type PayoutStatus = { #pending; #paid };

  type DsaPayoutRecord = {
    id : Nat;
    connectorId : Nat;
    amount : Float;
    month : Text;
    status : PayoutStatus;
  };

  type SummaryStats = {
    loanCount : Nat;
    partnerCount : Nat;
    employeeCount : Nat;
    invoiceCount : Nat;
    connectorCount : Nat;
    accountingEntryCount : Nat;
  };

  type AccountingSummary = {
    totalIncome : Float;
    totalExpenses : Float;
    netBalance : Float;
    entryCount : Nat;
  };

  type UserProfile = {
    name : Text;
    email : Text;
    department : Text;
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let loanApplications = Map.empty<Nat, LoanApplication>();
  let dsaPartners = Map.empty<Nat, DsaPartner>();
  let employees = Map.empty<Nat, Employee>();
  let invoices = Map.empty<Nat, Invoice>();
  let accountEntries = Map.empty<Nat, AccountEntry>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let dsaConnectors = Map.empty<Nat, DsaConnector>();
  let dsaPayoutRecords = Map.empty<Nat, DsaPayoutRecord>();

  type EmployeeId = Nat;
  let attendanceRecords = Map.empty<EmployeeId, [AttendanceRecord]>();

  var nextLoanId = 0;
  var nextPartnerId = 0;
  var nextEmployeeId = 0;
  var nextInvoiceId = 0;
  var nextConnectorId = 0;
  var nextAccountEntryId = 0;
  var nextPayoutId = 0;

  // Helpers
  func padToFourDigits(id : Nat) : Text {
    let number = id + 1;
    if (number < 10) {
      "000" # number.toText();
    } else if (number < 100) {
      "00" # number.toText();
    } else if (number < 1000) {
      "0" # number.toText();
    } else {
      number.toText();
    };
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile({ user : Principal }) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Loan Application Management
  public shared ({ caller }) func createLoanApplication(applicantName : Text, amount : Float) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can apply for loans");
    };

    let id = nextLoanId;
    nextLoanId += 1;

    let application : LoanApplication = {
      id;
      applicantName;
      amount;
      status = #pending;
    };

    loanApplications.add(id, application);
    id;
  };

  public shared ({ caller }) func updateLoanStatus(loanId : Nat, status : LoanStatus) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update loan status");
    };

    switch (loanApplications.get(loanId)) {
      case (null) { Runtime.trap("Loan application not found") };
      case (?loan) {
        let updatedLoan = {
          loan with
          status;
        };
        loanApplications.add(loanId, updatedLoan);
      };
    };
  };

  public query ({ caller }) func getAllLoans() : async [LoanApplication] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view loan applications");
    };
    loanApplications.values().toArray().sort();
  };

  // DSA Connector Management
  public shared ({ caller }) func addDsaConnector(name : Text, contact : Text, commissionType : Text, commissionPct : Float, commissionSlabs : Text) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can add DSA connectors");
    };

    if (commissionPct < 0 or commissionPct > 100) {
      Runtime.trap("Commission percentage must be between 0 and 100");
    };

    let id = nextConnectorId;
    nextConnectorId += 1;

    let connectorCode = "CON-" # padToFourDigits(id);

    let connector : DsaConnector = {
      id;
      name;
      contact;
      commissionType;
      commissionPct;
      commissionSlabs;
      connectorCode;
    };

    dsaConnectors.add(id, connector);
    id;
  };

  public shared ({ caller }) func updateDsaConnector(id : Nat, name : Text, contact : Text, commissionType : Text, commissionPct : Float, commissionSlabs : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update DSA connectors");
    };

    switch (dsaConnectors.get(id)) {
      case (null) { Runtime.trap("Connector not found") };
      case (?connector) {
        if (commissionPct < 0 or commissionPct > 100) {
          Runtime.trap("Commission percentage must be between 0 and 100");
        };

        let updatedConnector = { 
          connector with 
          name; 
          contact; 
          commissionType;
          commissionPct;
          commissionSlabs;
        };
        dsaConnectors.add(id, updatedConnector);
      };
    };
  };

  public query ({ caller }) func getAllConnectors() : async [DsaConnector] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view connectors");
    };
    dsaConnectors.values().toArray().sort();
  };

  // DSA Partner Management
  public shared ({ caller }) func addDsaPartner(name : Text, contact : Text) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can add DSA partners");
    };

    let id = nextPartnerId;
    nextPartnerId += 1;

    let dsaCode = "DSA-" # padToFourDigits(id);

    let partner : DsaPartner = {
      name;
      contact;
      dsaCode;
    };

    dsaPartners.add(id, partner);
    id;
  };

  public query ({ caller }) func getAllPartners() : async [DsaPartner] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view DSA partners");
    };
    dsaPartners.values().toArray().sort();
  };

  // DSA Payout Records
  public shared ({ caller }) func addPayoutRecord(connectorId : Nat, amount : Float, month : Text) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can add payout records");
    };

    if (amount < 0) {
      Runtime.trap("Payout amount must be positive");
    };

    // Verify the referenced connector exists
    if (not dsaConnectors.containsKey(connectorId)) {
      Runtime.trap("Referenced DSA connector does not exist");
    };

    let id = nextPayoutId;
    nextPayoutId += 1;

    let payout : DsaPayoutRecord = {
      id;
      connectorId;
      amount;
      month;
      status = #pending;
    };

    dsaPayoutRecords.add(id, payout);
    id;
  };

  public shared ({ caller }) func updatePayoutStatus(id : Nat, status : PayoutStatus) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update payout status");
    };

    switch (dsaPayoutRecords.get(id)) {
      case (null) { Runtime.trap("Payout record not found") };
      case (?payout) {
        let updatedPayout = { payout with status };
        dsaPayoutRecords.add(id, updatedPayout);
      };
    };
  };

  public query ({ caller }) func getAllPayouts() : async [DsaPayoutRecord] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view payouts");
    };
    dsaPayoutRecords.values().toArray().sort();
  };

  // Employee Management
  public shared ({ caller }) func addEmployee(name : Text, role : Text) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can add employees");
    };

    let id = nextEmployeeId;
    nextEmployeeId += 1;

    let employee : Employee = {
      id;
      name;
      role;
    };

    employees.add(id, employee);
    id;
  };

  public shared ({ caller }) func updateEmployee(id : Nat, name : Text, role : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update employees");
    };
    switch (employees.get(id)) {
      case (null) { Runtime.trap("Employee not found") };
      case (?employee) {
        employees.add(id, { employee with name; role });
      };
    };
  };

  public query ({ caller }) func getAllEmployees() : async [Employee] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view employees");
    };
    employees.values().toArray().sort();
  };

  public shared ({ caller }) func removeEmployee(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can remove employees");
    };
    switch (employees.get(id)) {
      case (null) { Runtime.trap("Employee not found") };
      case (?_) { ignore employees.remove(id) };
    };
  };

  // Attendance Management
  public shared ({ caller }) func markAttendance(employeeId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can mark attendance");
    };

    // Verify employee exists
    switch (employees.get(employeeId)) {
      case (null) { Runtime.trap("Employee not found") };
      case (?_) {
        let record : AttendanceRecord = {
          employeeId;
          timestamp = Time.now();
        };

        let newRecord = [record];
        let currentRecords = attendanceRecords.get(employeeId);
        switch (currentRecords) {
          case (null) {
            attendanceRecords.add(employeeId, newRecord);
          };
          case (?records) {
            // Insert new record at beginning
            let updatedRecords = newRecord.concat(records);
            attendanceRecords.add(employeeId, updatedRecords);
          };
        };
      };
    };
  };

  public query ({ caller }) func getAttendanceHistory(employeeId : Nat) : async [AttendanceRecord] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view attendance records");
    };

    let records = attendanceRecords.get(employeeId);
    switch (records) {
      case (null) { [] };
      case (?records) { records };
    };
  };

  // Invoice Management
  public shared ({ caller }) func createInvoice(clientName : Text, amount : Float) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can create invoices");
    };

    let id = nextInvoiceId;
    nextInvoiceId += 1;

    let invoice : Invoice = {
      id;
      clientName;
      amount;
      status = #unpaid;
    };

    invoices.add(id, invoice);
    id;
  };

  public shared ({ caller }) func updateInvoiceStatus(invoiceId : Nat, status : InvoiceStatus) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update invoices");
    };

    switch (invoices.get(invoiceId)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?invoice) {
        let updatedInvoice = {
          invoice with
          status;
        };
        invoices.add(invoiceId, updatedInvoice);
      };
    };
  };

  public query ({ caller }) func getAllInvoices() : async [Invoice] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view invoices");
    };
    invoices.values().toArray().sort();
  };

  // Accounting Management
  public shared ({ caller }) func createAccountEntry(title : Text, description : Text, amount : Float, entryType : AccountingEntryType, category : Text) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can add accounting entries");
    };

    let id = nextAccountEntryId;
    nextAccountEntryId += 1;

    let entry : AccountEntry = {
      id;
      title;
      description;
      amount;
      entryType;
      category;
      timestamp = Time.now();
    };

    accountEntries.add(id, entry);
    id;
  };

  public query ({ caller }) func getAllAccountEntries() : async [AccountEntry] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view entries");
    };

    accountEntries.values().toArray().sort();
  };

  public query ({ caller }) func getAccountingSummary() : async AccountingSummary {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access");
    };

    let entries = accountEntries.values().toArray();
    var totalIncome : Float = 0;
    var totalExpenses : Float = 0;

    for (entry in entries.values()) {
      switch (entry.entryType) {
        case (#income) { totalIncome += entry.amount };
        case (#expense) { totalExpenses += entry.amount };
      };
    };

    {
      totalIncome;
      totalExpenses;
      netBalance = totalIncome - totalExpenses;
      entryCount = entries.size();
    };
  };

  // Admin Panel - getAllUsers returns all registered users with their roles
  public query ({ caller }) func getAllUsers() : async [(Principal, AccessControl.UserRole)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };
    userProfiles.keys().toArray().map(
      func(principal) {
        (principal, AccessControl.getUserRole(accessControlState, principal));
      }
    );
  };

  // Admin Panel - claimAdminIfNoneExists is PUBLIC for bootstrap
  public shared ({ caller }) func claimAdminIfNoneExists() : async Bool {
    // This is a PUBLIC function - no authorization check
    // Check if any admin exists by iterating through all users with profiles
    let allUsers = userProfiles.keys().toArray();
    var hasAdmin = false;
    
    for (user in allUsers.values()) {
      if (AccessControl.isAdmin(accessControlState, user)) {
        hasAdmin := true;
      };
    };

    if (not hasAdmin) {
      // No admins exist, assign admin role to caller
      AccessControl.assignRole(accessControlState, caller, caller, #admin);
      true;
    } else {
      // Admins already exist, do nothing
      false;
    };
  };

  // Dashboard
  public query ({ caller }) func getSummaryStats() : async SummaryStats {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view dashboard statistics");
    };
    {
      loanCount = loanApplications.size();
      partnerCount = dsaPartners.size();
      employeeCount = employees.size();
      invoiceCount = invoices.size();
      accountingEntryCount = accountEntries.size();
      connectorCount = dsaConnectors.size();
    };
  };
};
