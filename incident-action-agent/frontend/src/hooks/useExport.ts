import { useAppStore } from '../store/appStore';

export const useExport = () => {
  const { addToast } = useAppStore();

  const exportToJSON = <T>(data: T[], filename: string) => {
    try {
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      downloadBlob(blob, `${filename}.json`);

      addToast({
        type: 'success',
        message: `Exported ${data.length} items to ${filename}.json`,
      });
    } catch (error) {
      console.error('Export to JSON failed:', error);
      addToast({
        type: 'error',
        message: 'Failed to export data. Please try again.',
      });
    }
  };

  const exportToCSV = <T extends Record<string, any>>(data: T[], filename: string) => {
    try {
      if (data.length === 0) {
        addToast({
          type: 'warning',
          message: 'No data to export',
        });
        return;
      }

      // Get all unique keys from all objects
      const keys = Array.from(
        new Set(data.flatMap(item => Object.keys(item)))
      );

      // Create CSV header
      const header = keys.join(',');

      // Create CSV rows
      const rows = data.map(item =>
        keys
          .map(key => {
            const value = item[key];
            // Handle different value types
            if (value === null || value === undefined) return '';
            if (typeof value === 'object') return JSON.stringify(value);
            // Escape quotes and wrap in quotes if contains comma
            const stringValue = String(value);
            if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
              return `"${stringValue.replace(/"/g, '""')}"`;
            }
            return stringValue;
          })
          .join(',')
      );

      const csv = [header, ...rows].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      downloadBlob(blob, `${filename}.csv`);

      addToast({
        type: 'success',
        message: `Exported ${data.length} items to ${filename}.csv`,
      });
    } catch (error) {
      console.error('Export to CSV failed:', error);
      addToast({
        type: 'error',
        message: 'Failed to export data. Please try again.',
      });
    }
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      addToast({
        type: 'success',
        message: 'Copied to clipboard!',
      });
    } catch (error) {
      console.error('Copy to clipboard failed:', error);
      addToast({
        type: 'error',
        message: 'Failed to copy to clipboard',
      });
    }
  };

  return {
    exportToJSON,
    exportToCSV,
    copyToClipboard,
  };
};
