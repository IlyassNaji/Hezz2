import { Card as CardModel } from '../models/card.model';

const suitMap: Record<string, CardModel['suit']> = {
  Argent: 'argent',
  argent: 'argent',
  Baton: 'baton',
  baton: 'baton',
  Cup: 'cup',
  cup: 'cup',
  Epee: 'epee',
  epee: 'epee'
};

function capitalizeSuit(s: string) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function mapSchemaCardToModel(schemaCard: any): CardModel {
  // if backend already provided an img path, use it
  if (schemaCard.img) return {
    id: schemaCard.id,
    value: Number(schemaCard.rank) || 0,
    suit: (schemaCard.suit || 'argent') as CardModel['suit'],
    image: schemaCard.img
  };

  const suitRaw = schemaCard.suit || '';
  const suit = suitMap[suitRaw] || (suitRaw.toLowerCase() as CardModel['suit']);
  const value = Number(schemaCard.rank) || 0;
  const suitCap = capitalizeSuit(suit);
  const filename = `carte${value}${suitCap}.png`;

  return {
    id: schemaCard.id,
    value,
    suit,
    image: `assets/cards/${filename}`
  };
}
