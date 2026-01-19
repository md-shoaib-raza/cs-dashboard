// @ts-nocheck
export const parseAmount = (val) => {
  if (val === undefined || val === null || val === '') return 0;
  const cleaned = String(val).replace(/[^\d.-]/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
};

export const formatCurrency = (val) => {
  if (val === undefined || val === null || isNaN(val) || val === 0) return "₹0";
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
  return `₹${Math.round(val).toLocaleString('en-IN')}`;
};

export const splitCSV = (row) => {
  if (!row) return [];
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    if (char === '"') inQuotes = !inQuotes;
    else if (char === ',' && !inQuotes) {
      result.push(current.trim().replace(/^"|"$/g, ''));
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim().replace(/^"|"$/g, ''));
  return result;
};

export const robustParseDate = (dateStr) => {
    if (!dateStr) return null;
    let d = new Date(dateStr);
    if (!isNaN(d.getTime())) return d;
    return null;
};

export const mapProduct = (raw) => {
    const str = String(raw || '').toUpperCase();
    const parts = str.split('_');
    const productPart = parts.length > 1 ? parts[1] : parts[0];
    if (productPart.includes('ASSESSMENT')) return 'Assessments';
    if (productPart.includes('CONTEST')) return 'Contest';
    if (productPart.includes('INTERVIEW')) return 'Interview';
    if (productPart.includes('COCALLER')) return 'CoCaller';
    if (productPart.includes('CAMPULSE')) return 'CamPulse';
    return productPart || 'Unknown';
};