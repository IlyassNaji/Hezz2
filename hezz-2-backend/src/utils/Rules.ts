import { GameState, Card } from "../rooms/schema/GameState";
import { Room } from "@colyseus/core";

export class Rules {
  // Validate whether the given play is legal. This is a high-level skeleton.
  static validatePlay(card: Card, state: GameState): boolean {
    // TODO: Implement full rules:
    // - follow suit if possible
    // - otherwise same number of symbols or same object/suit
    // - gold-first rule
    // For now, allow any play.
    return true;
  }

  // Apply special effects for 1 (skip), 2 (stackable attack), 7 (change suit)
  static applyCardEffects(card: Card, playerId: string, state: GameState, room?: Room<GameState>) {
    if (card.rank === "1") {
      // skip next player
      state.currentTurn = (state.currentTurn + 1) % state.playerOrder.length;
    }

    if (card.rank === "2") {
      // add to attack stack
      state.attackStack += 2;
      state.attackActive = true;
    }

    if (card.rank === "7") {
      // player must send a changeSuit message to set state.currentSuit
      // keep turn so that client can choose
      // we rely on client to send changeSuit message
    }

    // other cards: update current suit
    state.currentSuit = card.suit;
  }

  // Resolve attack stack when a player cannot respond with a 2
  static resolveAttackStack(state: GameState, room?: Room<GameState>) {
    if (!state.attackActive || state.attackStack <= 0) return;
    // TODO: find current player who must draw and assign cards from deck
    const idx = state.currentTurn;
    const targetId = state.playerOrder[idx];
    const target = state.players.get(targetId as string);
    if (!target) return;

    const drawCount = state.attackStack;
    const drawn = state.deck.splice(0, drawCount);
    for (const c of drawn) target.hand.push(c);
    state.attackStack = 0;
    state.attackActive = false;
  }
}
