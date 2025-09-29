import { Room, Client } from "@colyseus/core";
import { ArraySchema } from "@colyseus/schema";
import { GameState, Player, Card } from "./schema/GameState";
import { Deck } from "../utils/Deck";
import { Rules } from "../utils/Rules";

export class Hezz2Room extends Room<GameState> {
  maxClients = 4;
  state = new GameState();

  onCreate(options: any) {
    console.log("Hezz2Room created", options);

    this.setState(this.state);

    this.onMessage("join", (client: Client, message: { name: string }) => {
      // add player to state (use MapSchema API)
      const player = new Player();
      player.id = client.sessionId;
      player.name = message?.name || `Player_${client.sessionId.slice(0,4)}`;
      this.state.players.set(client.sessionId, player);

      // broadcast new lobby state automatically by Colyseus state sync
    });

    this.onMessage("start", (client: Client) => {
      // only the room creator or any player (TODO: permission checks)
      this.startGame();
    });

    this.onMessage("playCard", (client: Client, payload: { cardId: string }) => {
      try {
        this.playCard(client.sessionId, payload.cardId);
      } catch (e) {
        // send error back to client: Room.send expects (client, type, message?)
        this.send(client, "error", { message: (e as Error).message });
      }
    });

    this.onMessage("changeSuit", (client: Client, payload: { suit: string }) => {
      // when player plays a 7 and chooses a suit
      this.state.currentSuit = payload.suit;
      // advance turn
      this.nextTurn();
    });

    this.onMessage("draw", (client: Client) => {
      // player requests draw (when cannot play)
      const player = this.state.players.get(client.sessionId);
      if (!player) return;
      const drawCount = this.state.disk.length;
      const drawn = this.state.deck.splice(0, drawCount);
      for (const c of drawn) player.hand.push(c);
      this.state.disk.splice(0, drawCount);
      this.nextTurn();
    });
  }

  onJoin(client: Client, options: any) {
    console.log(client.sessionId, "joined Hezz2Room");
  }

  onLeave(client: Client, consented: boolean) {
    console.log(client.sessionId, "left Hezz2Room");
    this.state.players.delete(client.sessionId);
  }

  onDispose() {
    console.log("Hezz2Room disposing..");
  }

  // Simple start game flow (skeleton)
  startGame() {
    // create and shuffle deck
    this.state.deck = new ArraySchema<Card>(...Deck.createShuffledDeck());

    // deal 6 cards as default (TODO: configurable)
    const dealCount = 6;
    const playerIds = Array.from(this.state.players.keys());
    for (const id of playerIds) {
      const player = this.state.players.get(id);
      if (!player) continue;
      const dealt = Deck.deal(this.state.deck, dealCount);
      for (const c of dealt) player.hand.push(c);
    }

    // put one card on disk to start
    const top = this.state.deck.shift();
    if (top) this.state.disk.push(top);

    this.state.currentTurn = 0;
    this.state.attackStack = 0;
    this.state.currentSuit = this.state.disk[0]?.suit || null;

    // TODO: set player order mapping (index->playerId)
    // populate playerOrder (ArraySchema)
    this.state.playerOrder.splice(0, this.state.playerOrder.length);
    for (const id of playerIds) this.state.playerOrder.push(id);
  }

  playCard(playerId: string, cardId: string) {
  const player = this.state.players.get(playerId);
    if (!player) throw new Error("Player not found");

    // find card in player's hand
  const idx = player.hand.findIndex((c: any) => (c as any).id === cardId);
    if (idx === -1) throw new Error("Card not in hand");

    const card = player.hand[idx];

    // validate using Rules utility
    const valid = Rules.validatePlay(card, this.state);
    if (!valid) throw new Error("Invalid play according to rules");

    // remove from hand and push to disk
    player.hand.splice(idx, 1);
    this.state.disk.push(card);

    // apply special effects
    Rules.applyCardEffects(card, playerId, this.state, this);

    // check winner
    if (player.hand.length === 0 && player.rank === 0) {
      player.rank = ++this.state.nextRank; // first rank should be 1
    }

    // advance turn (unless effects changed it)
    this.nextTurn();
  }

  nextTurn() {
    // rotate through playerOrder
    if (!this.state.playerOrder || this.state.playerOrder.length === 0) return;

    this.state.currentTurn = (this.state.currentTurn + 1) % this.state.playerOrder.length;
    // TODO: if player at currentTurn has finished (rank>0) skip
  }
}
