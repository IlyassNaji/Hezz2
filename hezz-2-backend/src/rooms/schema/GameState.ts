import { Schema, type, MapSchema, ArraySchema } from "@colyseus/schema";

export class Card extends Schema {
  @type("string") id: string = "";
  @type("string") rank: string = ""; // numeric or face
  @type("string") suit: string = ""; // gold, cup, sword, stick, etc.
  @type("string") img?: string;
}

export class Player extends Schema {
  @type("string") id: string = "";
  @type("string") name: string = "";
  @type([Card]) hand = new ArraySchema<Card>();
  @type("number") rank: number = 0; // 0 = still playing
}

export class GameState extends Schema {
  @type({ map: Player }) players = new MapSchema<Player>();
  @type([Card]) deck = new ArraySchema<Card>();
  @type([Card]) disk = new ArraySchema<Card>();
  @type(["string"]) playerOrder = new ArraySchema<string>();
  @type("number") currentTurn: number = 0;
  @type("string") currentSuit: string | null = null;
  @type("number") attackStack: number = 0;
  @type("boolean") attackActive: boolean = false;
  @type("number") nextRank: number = 0;
}

export { Card as CardType };
