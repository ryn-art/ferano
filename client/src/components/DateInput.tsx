import { Input } from '@/components/ui/input';

interface DateInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  'data-testid'?: string;
}

export default function DateInput({ 
  id, 
  value, 
  onChange, 
  'data-testid': dataTestId 
}: DateInputProps) {

  // Convert dd/mm/yyyy to yyyy-mm-dd for HTML date input
  const convertToISO = (dateStr: string): string => {
    if (!dateStr || dateStr.length !== 10) return '';
    const [day, month, year] = dateStr.split('/');
    if (day && month && year && year.length === 4) {
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
    return '';
  };

  // Convert yyyy-mm-dd to dd/mm/yyyy
  const convertFromISO = (isoStr: string): string => {
    if (!isoStr) return '';
    const [year, month, day] = isoStr.split('-');
    if (year && month && day) {
      return `${day}/${month}/${year}`;
    }
    return '';
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isoValue = e.target.value;
    const formatted = convertFromISO(isoValue);
    onChange(formatted);
  };

  return (
    <div className="relative">
      <Input
        id={id}
        type="date"
        value={convertToISO(value)}
        onChange={handleDateChange}
        data-testid={dataTestId}
      />
      {value && (
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-sm text-foreground">
          {value}
        </div>
      )}
    </div>
  );
}