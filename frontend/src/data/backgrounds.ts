export type CustomBackgroundId = 'bg_sakura' | 'bg_aurora' | 'bg_beach' | 'bg_autumn';

export type BackgroundItem = {
  id: CustomBackgroundId;
  name: string;
  price: number;
  description: string;
  source: any;
  fallbackColor: string;
};

export const SHOP_BACKGROUNDS: BackgroundItem[] = [
  {
    id: 'bg_sakura',
    name: 'Parque Sakura',
    price: 60,
    description: 'Cerezos en flor, puente de madera y brisa primaveral.',
    source: require('../../assets/backgrounds/bg_sakura.jpg'),
    fallbackColor: '#FDE8EF',
  },
  {
    id: 'bg_beach',
    name: 'Costa Tropical',
    price: 65,
    description: 'Arena dorada, palmeras y agua turquesa para estudiar relajado.',
    source: require('../../assets/backgrounds/bg_beach.jpg'),
    fallbackColor: '#D6F3F0',
  },
  {
    id: 'bg_autumn',
    name: 'Bosque de Otoño',
    price: 70,
    description: 'Hojas doradas y faroles cálidos en un claro encantado.',
    source: require('../../assets/backgrounds/bg_autumn.jpg'),
    fallbackColor: '#FBE4D2',
  },
  {
    id: 'bg_aurora',
    name: 'Noche de Aurora',
    price: 80,
    description: 'Cielo estrellado con luces boreales sobre praderas nevadas.',
    source: require('../../assets/backgrounds/bg_aurora.jpg'),
    fallbackColor: '#1E2540',
  },
];

export function getBackgroundById(id: CustomBackgroundId): BackgroundItem | undefined {
  return SHOP_BACKGROUNDS.find((bg) => bg.id === id);
}
