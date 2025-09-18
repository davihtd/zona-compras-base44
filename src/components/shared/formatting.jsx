export function formatPrice(pygPrice, currency, exchangeRates) {
    if (typeof pygPrice !== 'number') return 'N/A';

    const rates = exchangeRates || {};

    try {
        if (currency === 'PYG') {
            return new Intl.NumberFormat('es-PY', { style: 'currency', currency: 'PYG', maximumFractionDigits: 0 }).format(pygPrice);
        }

        if (rates[currency] && typeof rates[currency] === 'number' && rates[currency] > 0) {
            const convertedPrice = pygPrice * rates[currency];
            return new Intl.NumberFormat('es-PY', { style: 'currency', currency: currency, maximumFractionDigits: 2 }).format(convertedPrice);
        }

        // Si la tasa no existe, es inválida, o es cero, devolver en PYG como fallback.
        const formattedPyg = new Intl.NumberFormat('es-PY', { style: 'currency', currency: 'PYG', maximumFractionDigits: 0 }).format(pygPrice);
        if (currency !== 'PYG') {
             return `${formattedPyg} (N/A en ${currency})`;
        }
        return formattedPyg;

    } catch (error) {
        console.error("Error formatting price:", error);
        // Fallback seguro en caso de error de Intl
        return `₲ ${pygPrice.toLocaleString('es-PY')}`;
    }
}