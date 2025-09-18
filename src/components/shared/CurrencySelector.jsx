import React, { useState, useEffect } from 'react';

export default function CurrencySelector({ onCurrencyChange }) {
    const [selectedCurrency, setSelectedCurrency] = useState('PYG');

    useEffect(() => {
        const storedCurrency = localStorage.getItem('selectedCurrency');
        if (storedCurrency) {
            setSelectedCurrency(storedCurrency);
            onCurrencyChange(storedCurrency);
        }
    }, [onCurrencyChange]);

    const handleChange = (e) => {
        const newCurrency = e.target.value;
        localStorage.setItem('selectedCurrency', newCurrency);
        setSelectedCurrency(newCurrency);
        onCurrencyChange(newCurrency);
    };

    return (
        <div className="flex items-center gap-2">
            <label htmlFor="currencySelect" className="text-sm font-medium text-slate-600">Moneda:</label>
            <select 
                id="currencySelect" 
                value={selectedCurrency} 
                onChange={handleChange}
                className="block w-full max-w-[150px] rounded-md border-slate-300 py-1.5 pl-3 pr-8 text-sm focus:border-brand-blue focus:ring-brand-blue"
            >
                <option value="PYG">Guaraníes (₲)</option>
                <option value="ARS">Pesos Arg. ($)</option>
                <option value="USD">Dólares (US$)</option>
                <option value="BRL">Reales (R$)</option>
            </select>
        </div>
    );
}