export const cropMap = {
  rice: 'Padi', maize: 'Jagung', chickpea: 'Kacang Arab', kidneybeans: 'Kacang Merah',
  pigeonpeas: 'Kacang Gude', mothbeans: 'Kacang Moth', mungbean: 'Kacang Hijau',
  blackgram: 'Kacang Hitam', lentil: 'Miju-miju', pomegranate: 'Delima', banana: 'Pisang',
  mango: 'Mangga', grapes: 'Anggur', watermelon: 'Semangka', muskmelon: 'Melon', apple: 'Apel',
  orange: 'Jeruk', papaya: 'Pepaya', coconut: 'Kelapa', cotton: 'Kapas', jute: 'Yute', coffee: 'Kopi',
};

export const getCropName = (name) => cropMap[name?.toLowerCase()] || name || '—';
