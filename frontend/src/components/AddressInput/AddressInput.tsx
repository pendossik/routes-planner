import { useState, useEffect } from 'react';
import type { Coords } from '../../types/coords';
import './AddressInput.css';

interface AddressInputProps {
  placeholder: string;
  onSelect: (coords: Coords, addressName: string) => void;
  value?: string;
}

export const AddressInput = ({ placeholder, onSelect, value }: AddressInputProps) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    if (value) setQuery(value);
  }, [value]);

  useEffect(() => {
    if (query.length < 3) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://catalog.api.2gis.com/3.0/items?q=${query}&point=92.8932,56.0153&radius=30000&fields=items.point&key=b5b0f314-5b47-44f5-9a0a-4dc26e24bae8`
        );
        const data = await res.json();

        if (data.result && data.result.items) {
          setResults(data.result.items);
        }
      } catch (error) {
        console.error('Ошибка геокодера:', error);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (item: any) => {
    const fullName = `${item.name} ${item.address_name && item.name !== item.address_name ? `(${item.address_name})` : ''}`.trim();
    
    setQuery(fullName); 
    setResults([]); 

    if (item.point) {
      onSelect([item.point.lon, item.point.lat], fullName);
    }
  };

  return (
    <div className='input-container'>
      <input
      className='input'
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
      />

      {results.length > 0 && (
        <ul className='suggest-list'>
          {results.map((item) => (
            <li
              className='suggest-el'
              key={item.id}
              onClick={() => handleSelect(item)}
            >
              {item.name} {item.address_name ? `(${item.address_name})` : ''}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};