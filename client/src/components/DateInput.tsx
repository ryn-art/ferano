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
    if (!dateStr || dateStr.length !== 10) return { day: '', month: '', year: '' };
    const [day, month, year] = dateStr.split('/');
    return { day: day || '', month: month || '', year: year || '' };
  };

  const { day, month, year } = parseDate(value);

  // Generate arrays for dropdowns
  const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString().padStart(2, '0'));
  const months = [
    { value: '01', label: 'January' },
    { value: '02', label: 'February' },
    { value: '03', label: 'March' },
    { value: '04', label: 'April' },
    { value: '05', label: 'May' },
    { value: '06', label: 'June' },
    { value: '07', label: 'July' },
    { value: '08', label: 'August' },
    { value: '09', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' }
  ];
  
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1900 + 1 }, (_, i) => (currentYear - i).toString());

  // Update date when any dropdown changes
  const updateDate = (newDay: string, newMonth: string, newYear: string) => {
    if (newDay && newMonth && newYear) {
      onChange(`${newDay}/${newMonth}/${newYear}`);
    } else {
      // Keep partial values for better UX
      const currentParsed = parseDate(value);
      const updatedDay = newDay || currentParsed.day;
      const updatedMonth = newMonth || currentParsed.month;
      const updatedYear = newYear || currentParsed.year;
      
      if (updatedDay || updatedMonth || updatedYear) {
        onChange(`${updatedDay}/${updatedMonth}/${updatedYear}`);
      } else {
        onChange('');
      }
    }
  };

  return (
    <div className="flex gap-2" id={id} data-testid={dataTestId}>
      {/* Day Dropdown */}
      <div className="flex-1">
        <Select value={day} onValueChange={(value) => updateDate(value, month, year)}>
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
        <Select value={month} onValueChange={(value) => updateDate(day, value, year)}>
          <SelectTrigger className="bg-white">
            <SelectValue placeholder="Month" />
          </SelectTrigger>
          <SelectContent className="bg-white max-h-60">
            {months.map((m) => (
              <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Year Dropdown */}
      <div className="flex-1">
        <Select value={year} onValueChange={(value) => updateDate(day, month, value)}>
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