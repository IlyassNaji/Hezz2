import { Card } from "../rooms/schema/GameState";

export class Deck {
  // use the same suit names as frontend assets: argent, baton, cup, epee
  static suits = ["argent", "baton", "cup", "epee"];
  static ranks = ["1","2","3","4","5","6","7","8","9","10","11","12"];

  static createDeck(): Card[] {
    const cards: Card[] = [];
    for (const suit of Deck.suits) {
      for (const rank of Deck.ranks) {
        const c = new Card();
  c.id = `${suit}_${rank}_${Math.random().toString(36).slice(2,9)}`;
  c.suit = suit;
  c.rank = rank;
  // match original asset naming like carte1Argent.png
  const suitCap = suit.charAt(0).toUpperCase() + suit.slice(1);
  c.img = `assets/cards/carte${rank}${suitCap}.png`;
        cards.push(c);
      }
    }
    return cards;
  }

  static shuffle<T>(arr: T[]): T[] {
    // Fisher-Yates
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  static createShuffledDeck(): Card[] {
    return Deck.shuffle(Deck.createDeck());
  }

  static deal(deck: Card[], count: number): Card[] {
    const hand: Card[] = deck.splice(0, count);
    return hand;
  }
}
