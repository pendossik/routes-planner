import React from 'react';

type TimePickerProps = {
  value: string;
  onChange: (val: string) => void;
};

export const TimePicker: React.FC<TimePickerProps> = ({ value, onChange }) => (
  <div>
    <label className="time-picker-label">Время прибытия:</label>
    <input
      type="time"
      className="time-picker-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);