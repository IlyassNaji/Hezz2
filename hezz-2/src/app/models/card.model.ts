export interface Card {
  id: string;
  value: number; // 1-12
  suit: 'argent' | 'baton' | 'cup' | 'epee';
  image: string; // relative path to image (e.g. "assets/cards/1_argent.png")
}
