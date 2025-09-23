import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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
  placeholder = "dd/mm/yyyy",
  'data-testid': dataTestId 
}: DateInputProps) {
  
  // Parse dd/mm/yyyy to get day, month, year
  const parseDate = (dateStr: string) => {
    if (!dateStr) return { day: '', month: '', year: '' };
    const parts = dateStr.split('/');
    return { 
      day: parts[0] || '', 
      month: parts[1] || '', 
      year: parts[2] || '' 
    };
  };

  const { day, month, year } = parseDate(value);

  // Generate arrays for dropdowns
  const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString().padStart(2, '0'));
  const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
  
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1900 + 1 }, (_, i) => (currentYear - i).toString());

  // Individual handlers for each dropdown - ALWAYS UPDATE
  const handleDayChange = (newDay: string) => {
    onChange(`${newDay}/${month}/${year}`);
  };

  const handleMonthChange = (newMonth: string) => {
    onChange(`${day}/${newMonth}/${year}`);
  };

  const handleYearChange = (newYear: string) => {
    onChange(`${day}/${month}/${newYear}`);
  };

  return (
    <div className="flex gap-2" id={id} data-testid={dataTestId}>
      {/* Day Dropdown */}
      <div className="flex-1">
        <Select value={day} onValueChange={handleDayChange}>
          <SelectTrigger className="bg-white">
            <SelectValue placeholder="Day" />
          </SelectTrigger>
          <SelectContent className="bg-white max-h-60">
            {days.map((d) => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Month Dropdown */}
      <div className="flex-[2]">
        <Select value={month} onValueChange={handleMonthChange}>
          <SelectTrigger className="bg-white">
            <SelectValue placeholder="Month" />
          </SelectTrigger>
          <SelectContent className="bg-white max-h-60">
            {months.map((m) => (
              <SelectItem key={m} value={m}>{m}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Year Dropdown */}
      <div className="flex-1">
        <Select value={year} onValueChange={handleYearChange}>
          <SelectTrigger className="bg-white">
            <SelectValue placeholder="Year" />
          </SelectTrigger>
          <SelectContent className="bg-white max-h-60">
            {years.map((y) => (
              <SelectItem key={y} value={y}>{y}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}