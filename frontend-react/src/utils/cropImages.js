const PLACEHOLDER =
  'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=1200&q=80&fit=crop';

export const cropImages = {
  rice: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&q=80&fit=crop',
  maize: 'https://images.unsplash.com/photo-1601593768797-3b2d2b6b3082?w=1200&q=80&fit=crop',
  chickpea: 'https://images.unsplash.com/photo-1598030304671-5aa1d6f21128?w=1200&q=80&fit=crop',
  kidneybeans: 'https://images.unsplash.com/photo-1587132137056-bfbf0166836e?w=1200&q=80&fit=crop',
  pigeonpeas: 'https://images.unsplash.com/photo-1585664811087-47f65abbad64?w=1200&q=80&fit=crop',
  mothbeans: 'https://images.unsplash.com/photo-1559181567-c3190b70f51a?w=1200&q=80&fit=crop',
  mungbean: 'https://images.unsplash.com/photo-1518977956812-cd3dbadaaf31?w=1200&q=80&fit=crop',
  blackgram: 'https://images.unsplash.com/photo-1523741543316-beb7fc7023d8?w=1200&q=80&fit=crop',
  lentil: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=1200&q=80&fit=crop',
  pomegranate: 'https://images.unsplash.com/photo-1549925801-e2ae09b44ac2?w=1200&q=80&fit=crop',
  banana: 'https://images.unsplash.com/photo-1528825871115-3581a5387919?w=1200&q=80&fit=crop',
  mango: 'https://images.unsplash.com/photo-1563941406054-949c1e5c3574?w=1200&q=80&fit=crop',
  grapes: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=1200&q=80&fit=crop',
  watermelon: 'https://images.unsplash.com/photo-1563252722-6434563a985d?w=1200&q=80&fit=crop',
  muskmelon: 'https://images.unsplash.com/photo-1567306301408-9b74779a11af?w=1200&q=80&fit=crop',
  apple: 'https://images.unsplash.com/photo-1570913149827-d2ac84ab3f9a?w=1200&q=80&fit=crop',
  orange: 'https://images.unsplash.com/photo-1622921491193-345c5244f7a7?w=1200&q=80&fit=crop',
  papaya: 'https://images.unsplash.com/photo-1591201252565-53e5e7f83f27?w=1200&q=80&fit=crop',
  coconut: 'https://images.unsplash.com/photo-1582561424760-0321d75e81fa?w=1200&q=80&fit=crop',
  cotton: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=1200&q=80&fit=crop',
  jute: 'https://images.unsplash.com/photo-1595435742956-e3bfbaf9ccf5?w=1200&q=80&fit=crop',
  coffee: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=1200&q=80&fit=crop',
};

export const getCropImage = (cropKey) => {
  const key = cropKey?.toLowerCase();
  return cropImages[key] || PLACEHOLDER;
};
