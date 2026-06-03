export const num = (v: unknown): number => {
  const n = parseFloat(String(v));
  return isNaN(n) ? 0 : n;
};

export const fmtVN = (n: number): string =>
  new Intl.NumberFormat('vi-VN').format(Math.round(n || 0));

export const compact = (n: number): string => {
  n = n || 0;
  if (n >= 1e9) return (n / 1e9).toFixed(2) + ' tỷ';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  return fmtVN(n);
};

export const monthLabel = (m: string): string => {
  const [y, mo] = m.split('-');
  return 'T' + Number(mo) + '/' + y.slice(2);
};
