export const kpiData = [
  { label: 'Total Customers', value: 12450, icon: 'Users', color: '#3B82F6', borderColor: '#3B82F6', suffix: '' },
  { label: 'High Risk', value: 342, icon: 'AlertTriangle', color: '#EF4444', borderColor: '#EF4444', suffix: '' },
  { label: 'Medium Risk', value: 1204, icon: 'AlertCircle', color: '#F59E0B', borderColor: '#F59E0B', suffix: '' },
  { label: 'Low Risk', value: 10904, icon: 'ShieldCheck', color: '#10B981', borderColor: '#10B981', suffix: '' },
  { label: 'Delinquency Rate', value: 2.7, icon: 'TrendingDown', color: '#6366F1', borderColor: '#6366F1', suffix: '%' },
  { label: 'Model Accuracy', value: 94.3, icon: 'Brain', color: '#8B5CF6', borderColor: '#8B5CF6', suffix: '%' },
];

export const alerts = [
  { id: 'CUS-4821', name: 'R*** S***', risk: 'HIGH', reason: 'EMI missed, 3 consecutive late payments', time: '3 min ago' },
  { id: 'CUS-3317', name: 'P*** K***', risk: 'HIGH', reason: 'Credit utilization spiked to 94%', time: '11 min ago' },
  { id: 'CUS-7092', name: 'A*** M***', risk: 'MEDIUM', reason: 'Salary delay >15 days this month', time: '28 min ago' },
  { id: 'CUS-1188', name: 'V*** T***', risk: 'HIGH', reason: 'Savings depleted, negative balance', time: '45 min ago' },
  { id: 'CUS-5540', name: 'D*** R***', risk: 'MEDIUM', reason: 'EMI/income ratio exceeded 60%', time: '1 hr ago' },
  { id: 'CUS-2904', name: 'S*** N***', risk: 'HIGH', reason: 'Multiple loan accounts overdue', time: '2 hr ago' },
];

export const customers = [
  { id: 'CUS-4821', name: 'R*** S***', score: 0.91, level: 'HIGH', emiStatus: 'Overdue', daysUntilDue: 3, lastContact: '2025-05-10', loanType: 'Personal' },
  { id: 'CUS-3317', name: 'P*** K***', score: 0.87, level: 'HIGH', emiStatus: 'Overdue', daysUntilDue: 1, lastContact: '2025-05-12', loanType: 'Home Loan' },
  { id: 'CUS-7092', name: 'A*** M***', score: 0.74, level: 'MEDIUM', emiStatus: 'Pending', daysUntilDue: 8, lastContact: '2025-05-14', loanType: 'Auto' },
  { id: 'CUS-1188', name: 'V*** T***', score: 0.88, level: 'HIGH', emiStatus: 'Overdue', daysUntilDue: 2, lastContact: '2025-05-09', loanType: 'Business' },
  { id: 'CUS-5540', name: 'D*** R***', score: 0.62, level: 'MEDIUM', emiStatus: 'Pending', daysUntilDue: 12, lastContact: '2025-05-15', loanType: 'Personal' },
  { id: 'CUS-2904', name: 'S*** N***', score: 0.79, level: 'HIGH', emiStatus: 'Overdue', daysUntilDue: 5, lastContact: '2025-05-11', loanType: 'Home Loan' },
  { id: 'CUS-6631', name: 'M*** J***', score: 0.43, level: 'MEDIUM', emiStatus: 'Paid', daysUntilDue: 22, lastContact: '2025-05-16', loanType: 'Auto' },
  { id: 'CUS-8812', name: 'K*** V***', score: 0.18, level: 'LOW', emiStatus: 'Paid', daysUntilDue: 30, lastContact: '2025-04-30', loanType: 'Home Loan' },
  { id: 'CUS-9201', name: 'L*** B***', score: 0.12, level: 'LOW', emiStatus: 'Paid', daysUntilDue: 28, lastContact: '2025-05-01', loanType: 'Personal' },
  { id: 'CUS-0445', name: 'F*** C***', score: 0.08, level: 'LOW', emiStatus: 'Paid', daysUntilDue: 25, lastContact: '2025-05-03', loanType: 'Business' },
];

export const trendData = [
  { month: 'Jun', high: 210, medium: 980, low: 11200 },
  { month: 'Jul', high: 240, medium: 1020, low: 11100 },
  { month: 'Aug', high: 265, medium: 1050, low: 11000 },
  { month: 'Sep', high: 290, medium: 1080, low: 10950 },
  { month: 'Oct', high: 305, medium: 1120, low: 10900 },
  { month: 'Nov', high: 320, medium: 1160, low: 10850 },
  { month: 'Dec', high: 310, medium: 1180, low: 10820 },
  { month: 'Jan', high: 325, medium: 1195, low: 10800 },
  { month: 'Feb', high: 332, medium: 1200, low: 10780 },
  { month: 'Mar', high: 338, medium: 1202, low: 10750 },
  { month: 'Apr', high: 340, medium: 1203, low: 10740 },
  { month: 'May', high: 342, medium: 1204, low: 10904 },
];

export const shapFeatures = [
  { feature: 'Credit Utilization', value: 0.34, direction: 'positive' },
  { feature: 'EMI Instability', value: 0.28, direction: 'positive' },
  { feature: 'Salary Delay', value: 0.21, direction: 'positive' },
  { feature: 'Savings Balance', value: -0.15, direction: 'negative' },
  { feature: 'Employment Years', value: -0.11, direction: 'negative' },
  { feature: 'Monthly Income', value: -0.09, direction: 'negative' },
  { feature: 'Loan-to-Income', value: 0.07, direction: 'positive' },
];

export const delinquencyForecast = [
  { month: 'May', actual: 342, forecast: null },
  { month: 'Jun', actual: null, forecast: 358 },
  { month: 'Jul', actual: null, forecast: 371 },
];

export const reports = [
  { type: 'Daily Delinquency Report', desc: 'New high-risk customers, EMIs due today', formats: ['PDF', 'CSV'], lastRun: '2025-05-21' },
  { type: 'Monthly Portfolio Summary', desc: 'Risk distribution, trend analysis, model accuracy', formats: ['PDF', 'Excel'], lastRun: '2025-05-01' },
  { type: 'SHAP Analytics Report', desc: 'Feature importance over time, key risk drivers', formats: ['PDF', 'Excel'], lastRun: '2025-05-15' },
  { type: 'Customer Risk Report', desc: 'Individual risk timeline and factor history', formats: ['PDF'], lastRun: '2025-05-18' },
  { type: 'Regulatory Compliance Report', desc: 'Audit-ready SHAP logs, model performance metrics', formats: ['PDF', 'CSV'], lastRun: '2025-05-20' },
  { type: 'Custom Report Builder', desc: 'Select metrics, date range, and customer segments', formats: ['PDF', 'Excel', 'CSV'], lastRun: null },
];
