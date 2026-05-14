//CONSTANTS
const SUITS = ["hearts", "diamonds", "clubs", "spades"];
const RANKS = [1,2,3,4,5,6,7,8,9,10,11,12,13];

//SYSTEM STRUCTURE
let state ={
    stock: [],
    waste: [],
    foundations:[[], [], [], []],
    tableau: [[], [], [], [], [], [], []]
};

function CreateDeck(){
    let deck = [];
    for (let i = 0; i < SUITS.length; i++){
        for (let j = 0; j < RANKS.length; j++){
            deck.push({suit: SUITS[i], rank: RANKS[j], faceUp: false});
        }
    }
    return deck;
}

function ShuffleDeck(deck)
{
    for (let i = deck.length - 1; i > 0; i--){
        let j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
}

function DealCards(deck){
    for (let i = 0; i < 7; i++){
        for (let j = 0; j <= i; j++){
            let card = deck.pop();
            if (j === i) card.faceUp = true;
            state.tableau[i].push(card);
        }
    }
    state.stock = deck;
}

function startGame() {
    let deck = CreateDeck();
    ShuffleDeck(deck);
    DealCards(deck);
    console.log(state);  
}

startGame();

