import { useState, useEffect } from 'react';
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
      day: parts[0] && parts[0] !== '' ? parts[0] : '', 
      month: parts[1] && parts[1] !== '' ? parts[1] : '', 
      year: parts[2] && parts[2] !== '' ? parts[2] : '' 
    };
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

  // Build proper date string
  const buildDateString = (d: string, m: string, y: string) => {
    if (d && m && y) {
      return `${d}/${m}/${y}`;
    }
    return '';
  };

  // Individual handlers for each dropdown
  const handleDayChange = (newDay: string) => {
    const newDate = buildDateString(newDay, month, year);
    onChange(newDate);
  };

  const handleMonthChange = (newMonth: string) => {
    const newDate = buildDateString(day, newMonth, year);
    onChange(newDate);
  };

  const handleYearChange = (newYear: string) => {
    const newDate = buildDateString(day, month, newYear);
    onChange(newDate);
  };

  return (
    <div className="flex gap-2" id={id} data-testid={dataTestId}>
      {/* Day Dropdown */}
      <div className="flex-1">
        <Select value={day || ''} onValueChange={handleDayChange}>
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
        <Select value={month || ''} onValueChange={handleMonthChange}>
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
        <Select value={year || ''} onValueChange={handleYearChange}>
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