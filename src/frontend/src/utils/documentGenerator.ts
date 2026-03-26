interface Employee {
  name: string;
  role: string;
}

const COMPANY = {
  name: "Uparjanam Solutions",
  address: "123 Business Park, Pune, Maharashtra - 411001",
  email: "info@uparjanam.com",
  phone: "9403892329",
};

export const docCSS = `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  @page { margin: 20mm; }
  body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; color: #1a1a2e; background: #fff; }
  .header { border-bottom: 3px solid #1a3a5c; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; }
  .logo-name { display: flex; align-items: center; gap: 12px; }
  .logo-img { width: 52px; height: 52px; border-radius: 10px; object-fit: cover; border: 2px solid #e0e4ef; }
  .logo-placeholder { width: 52px; height: 52px; border-radius: 10px; background: #1a3a5c; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 22px; font-weight: 700; }
  .company-name { font-size: 22px; font-weight: 700; color: #1a3a5c; letter-spacing: -0.5px; }
  .company-details { font-size: 11px; color: #555; line-height: 1.6; text-align: right; }
  .doc-title { font-size: 17px; font-weight: 700; color: #1a3a5c; text-align: center; margin-bottom: 24px; text-transform: uppercase; letter-spacing: 1px; }
  .section { margin-bottom: 18px; }
  .section-label { font-size: 11px; font-weight: 600; color: #888; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px; }
  .body-text { line-height: 1.8; color: #333; margin-bottom: 12px; }
  .highlight { font-weight: 600; color: #1a3a5c; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0; }
  th { background: #1a3a5c; color: #fff; padding: 8px 12px; text-align: left; font-size: 12px; }
  td { padding: 7px 12px; border-bottom: 1px solid #e8eaf0; font-size: 12px; }
  tr:nth-child(even) td { background: #f5f7fb; }
  .total-row td { font-weight: 700; background: #e8f0ff !important; color: #1a3a5c; border-top: 2px solid #1a3a5c; }
  .net-row td { font-weight: 700; background: #1a3a5c !important; color: #fff; font-size: 13px; }
  .footer { margin-top: 48px; border-top: 1px solid #ddd; padding-top: 20px; display: flex; justify-content: space-between; }
  .signature-block { text-align: center; }
  .signature-line { border-top: 1px solid #333; width: 160px; margin: 24px auto 6px; }
  .signature-label { font-size: 11px; color: #666; }
  .badge { display: inline-block; background: #e8f0ff; color: #1a3a5c; padding: 2px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
  @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
`;

function getLogo(): string | null {
  return localStorage.getItem("uparjanam_company_logo");
}

function logoHtml(logo: string | null): string {
  if (logo) return `<img src="${logo}" class="logo-img" alt="Logo" />`;
  return `<div class="logo-placeholder">U</div>`;
}

function companyHeader(logo: string | null, today: string): string {
  return `<div class="header"><div class="logo-name">${logoHtml(logo)}<div><div class="company-name">${COMPANY.name}</div><div style="font-size:11px;color:#666;margin-top:4px">${COMPANY.address}</div></div></div><div class="company-details">${COMPANY.email}<br/>${COMPANY.phone}<br/>Date: ${today}</div></div>`;
}

export function generateOfferLetter(
  employee: Employee,
  formData: {
    startDate: string;
    position: string;
    annualCtc: string;
    reportingManager: string;
  },
): { html: string; css: string } {
  const logo = getLogo();
  const today = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const startFormatted = formData.startDate
    ? new Date(formData.startDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : formData.startDate;

  const html = `
    ${companyHeader(logo, today)}
    <div class="doc-title">Letter of Offer</div>
    <div class="body-text">Dear <span class="highlight">${employee.name}</span>,</div>
    <div class="body-text">We are delighted to offer you the position of <span class="highlight">${formData.position}</span> at <span class="highlight">${COMPANY.name}</span>. After careful consideration of your skills and experience, we believe you will be a valuable addition to our team.</div>
    <div class="section"><table><thead><tr><th>Detail</th><th>Information</th></tr></thead><tbody>
      <tr><td>Position / Designation</td><td><strong>${formData.position}</strong></td></tr>
      <tr><td>Date of Joining</td><td><strong>${startFormatted}</strong></td></tr>
      <tr><td>Annual CTC</td><td><strong>&#8377; ${Number(formData.annualCtc).toLocaleString("en-IN")}</strong></td></tr>
      <tr><td>Reporting Manager</td><td><strong>${formData.reportingManager}</strong></td></tr>
      <tr><td>Employment Type</td><td>Full-time, Permanent</td></tr>
      <tr><td>Work Location</td><td>${COMPANY.address}</td></tr>
    </tbody></table></div>
    <div class="body-text">This offer is contingent upon successful completion of background verification and submission of required documents. Please confirm your acceptance by signing and returning a copy of this letter.</div>
    <div class="body-text">We look forward to welcoming you to the <span class="highlight">${COMPANY.name}</span> family!</div>
    <div class="footer">
      <div class="signature-block"><div class="signature-line"></div><div class="signature-label">Authorised Signatory<br/>${COMPANY.name}</div></div>
      <div class="signature-block"><div class="signature-line"></div><div class="signature-label">Candidate Signature<br/>${employee.name}</div></div>
    </div>
  `;
  return { html, css: docCSS };
}

export function generateJoiningLetter(
  employee: Employee,
  formData: { joiningDate: string; department: string; employeeId: string },
): { html: string; css: string } {
  const logo = getLogo();
  const today = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const joinFormatted = formData.joiningDate
    ? new Date(formData.joiningDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : formData.joiningDate;

  const html = `
    ${companyHeader(logo, today)}
    <div class="doc-title">Joining Letter</div>
    <div class="body-text">Dear <span class="highlight">${employee.name}</span>,</div>
    <div class="body-text">We are pleased to confirm your joining at <span class="highlight">${COMPANY.name}</span> effective <span class="highlight">${joinFormatted}</span>. We extend a warm welcome to you and look forward to your contributions to our growing team.</div>
    <div class="section"><table><thead><tr><th>Detail</th><th>Information</th></tr></thead><tbody>
      <tr><td>Employee Name</td><td><strong>${employee.name}</strong></td></tr>
      <tr><td>Employee ID</td><td><span class="badge">${formData.employeeId}</span></td></tr>
      <tr><td>Designation</td><td><strong>${employee.role}</strong></td></tr>
      <tr><td>Department</td><td><strong>${formData.department}</strong></td></tr>
      <tr><td>Date of Joining</td><td><strong>${joinFormatted}</strong></td></tr>
      <tr><td>Work Location</td><td>${COMPANY.address}</td></tr>
    </tbody></table></div>
    <div class="body-text">Please report to the HR department on your joining date with all required original documents for verification. Your onboarding schedule and access credentials will be provided on the first day.</div>
    <div class="body-text">Congratulations and welcome aboard!</div>
    <div class="footer">
      <div class="signature-block"><div class="signature-line"></div><div class="signature-label">HR Manager<br/>${COMPANY.name}</div></div>
      <div class="signature-block"><div class="signature-line"></div><div class="signature-label">Employee Signature<br/>${employee.name}</div></div>
    </div>
  `;
  return { html, css: docCSS };
}

export function generateSalarySlip(
  employee: Employee,
  formData: {
    monthYear: string;
    basic: number;
    hra: number;
    ta: number;
    otherAllowances: number;
    pf: number;
    professionalTax: number;
    employeeId: string;
  },
): { html: string; css: string } {
  const logo = getLogo();

  const gross =
    formData.basic + formData.hra + formData.ta + formData.otherAllowances;
  const totalDeductions = formData.pf + formData.professionalTax;
  const net = gross - totalDeductions;

  const monthLabel = formData.monthYear
    ? new Date(`${formData.monthYear}-01`).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      })
    : formData.monthYear;

  const today = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const fmt = (n: number) =>
    `&#8377; ${n.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

  const html = `
    ${companyHeader(logo, today)}
    <div class="doc-title">Salary Slip &#8212; ${monthLabel}</div>
    <table style="margin-bottom:20px"><tbody>
      <tr><td style="width:50%"><span class="section-label">Employee Name</span><br/><strong>${employee.name}</strong></td><td><span class="section-label">Employee ID</span><br/><span class="badge">${formData.employeeId}</span></td></tr>
      <tr><td><span class="section-label">Designation</span><br/><strong>${employee.role}</strong></td><td><span class="section-label">Pay Period</span><br/><strong>${monthLabel}</strong></td></tr>
    </tbody></table>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
      <div><table><thead><tr><th colspan="2">Earnings</th></tr></thead><tbody>
        <tr><td>Basic Salary</td><td style="text-align:right">${fmt(formData.basic)}</td></tr>
        <tr><td>HRA</td><td style="text-align:right">${fmt(formData.hra)}</td></tr>
        <tr><td>Transport Allowance</td><td style="text-align:right">${fmt(formData.ta)}</td></tr>
        <tr><td>Other Allowances</td><td style="text-align:right">${fmt(formData.otherAllowances)}</td></tr>
        <tr class="total-row"><td>Gross Earnings</td><td style="text-align:right">${fmt(gross)}</td></tr>
      </tbody></table></div>
      <div><table><thead><tr><th colspan="2">Deductions</th></tr></thead><tbody>
        <tr><td>Provident Fund (PF)</td><td style="text-align:right">${fmt(formData.pf)}</td></tr>
        <tr><td>Professional Tax</td><td style="text-align:right">${fmt(formData.professionalTax)}</td></tr>
        <tr class="total-row"><td>Total Deductions</td><td style="text-align:right">${fmt(totalDeductions)}</td></tr>
      </tbody></table></div>
    </div>
    <table style="margin-top:16px"><tbody><tr class="net-row"><td>Net Salary (Take Home)</td><td style="text-align:right">${fmt(net)}</td></tr></tbody></table>
    <div class="footer">
      <div style="font-size:11px;color:#888">This is a computer-generated salary slip and does not require a physical signature.</div>
      <div class="signature-block"><div class="signature-line"></div><div class="signature-label">Authorised Signatory<br/>${COMPANY.name}</div></div>
    </div>
  `;
  return { html, css: docCSS };
}
