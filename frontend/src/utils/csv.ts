import type { ReportExportRow } from '@/types';

const escapeCsvValue = (value: string | number): string => {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export function exportTransactionsCsv(rows: ReportExportRow[], filename: string): void {
  const headers = [
    'Date',
    'Time',
    'Type',
    'Category / Source',
    'Description',
    'Payment Method',
    'Amount (INR)',
    'Notes',
  ];

  const csvLines = [
    headers.join(','),
    ...rows.map((row) =>
      [
        escapeCsvValue(row.date),
        escapeCsvValue(row.time),
        escapeCsvValue(row.type),
        escapeCsvValue(row.categoryOrSource),
        escapeCsvValue(row.description),
        escapeCsvValue(row.paymentMethod),
        escapeCsvValue(row.amount),
        escapeCsvValue(row.notes),
      ].join(',')
    ),
  ];

  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
