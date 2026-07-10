import { AddressInput } from "../AddressInput/AddressInput"
import type { Coords } from "../../types/coords";
import './AddressSearch.css';

interface AddressSearchProps {
  onStartSelect: (coords: Coords, addressName: string) => void;
  onFinishSelect: (coords: Coords, addressName: string) => void;
  startValue: string;
  finishValue: string;
}

export const AddressSearch = ({
  onStartSelect,
  onFinishSelect,
  startValue,
  finishValue
}: AddressSearchProps) => {
  return (
    <div className="address-search">
      <AddressInput 
        placeholder="Откуда" 
        onSelect={onStartSelect} 
        value={startValue} 
      />
      <AddressInput 
        placeholder="Куда" 
        onSelect={onFinishSelect} 
        value={finishValue} 
      />
    </div>
  );
};