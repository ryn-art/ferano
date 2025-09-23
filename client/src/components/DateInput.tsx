import { useState, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Calendar } from 'lucide-react';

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
  const dateInputRef = useRef<HTMLInputElement>(null);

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

  // Format input as user types
  const formatInput = (inputValue: string): string => {
    // Remove all non-digits
    const digits = inputValue.replace(/\D/g, '');
    
    // Format as dd/mm/yyyy
    if (digits.length >= 8) {
      const day = digits.substring(0, 2);
      const month = digits.substring(2, 4);
      const year = digits.substring(4, 8);
      return `${day}/${month}/${year}`;
    } else if (digits.length >= 4) {
      const day = digits.substring(0, 2);
      const month = digits.substring(2, 4);
      const year = digits.substring(4);
      return `${day}/${month}/${year}`;
    } else if (digits.length >= 2) {
      const day = digits.substring(0, 2);
      const month = digits.substring(2);
      return `${day}/${month}`;
    } else {
      return digits;
    }
  };

  const handleTextInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatInput(e.target.value);
    onChange(formatted);
  };

  const handleDatePickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isoValue = e.target.value;
    const formatted = convertFromISO(isoValue);
    onChange(formatted);
  };

  const openDatePicker = () => {
    if (dateInputRef.current) {
      dateInputRef.current.click();
    }
  };

  return (
    <div className="relative">
      {/* Visible text input showing dd/mm/yyyy */}
      <Input
        id={id}
        type="text"
        value={value}
        onChange={handleTextInputChange}
        placeholder={placeholder}
        maxLength={10}
        data-testid={dataTestId}
        className="pr-10"
      />
      
      {/* Hidden date input for calendar functionality */}
      <input
        ref={dateInputRef}
        type="date"
        value={convertToISO(value)}
        onChange={handleDatePickerChange}
        className="absolute inset-0 opacity-0 cursor-pointer"
        tabIndex={-1}
      />
      
      {/* Calendar icon */}
      <Calendar 
        className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground cursor-pointer hover:text-foreground"
        onClick={openDatePicker}
      />
    </div>
  );
}