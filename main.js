let shuffleRes;
let shuffleData;
let deckId;
let fyra;
let fyraData;
let dealerP;
let spelareP;
let bett;
if (!localStorage.number) {
    localStorage.number = 50;
}
document.getElementById("permaP").innerHTML = ("Pengar: ") + localStorage.number
async function kort(){
    //Hämta en kortlek
    shuffleRes = await fetch ("https://deckofcardsapi.com/api/deck/new/shuffle/?deck_count=6");
    shuffleData = await shuffleRes.json();
    deckId = shuffleData.deck_id;
    if (!localStorage.Id){
        localStorage.Id = deckId;
    }
    console.log(deckId)
    
    //Drar 4 start kort
    fyra = await fetch(`https://deckofcardsapi.com/api/deck/${deckId}/draw/?count=4`)
    fyraData = await fyra.json();
    for(let i = 0; i < 4; i++){
        console.log(fyraData.cards[i].code + " kort: " + (i+1))
    }
    console.log(fyraData.remaining + " kort kvar")
    //Kort nummer
    for(let i = 0; i < 4; i++){
        console.log(fyraData.cards[i].value)
    }
    points()
    //Visar korten
    document.getElementById("dealer1").src = fyraData.cards[0].image;
    document.getElementById("dealer2").src = fyraData.cards[1].image;
    document.getElementById("spelare1").src = fyraData.cards[2].image;
    document.getElementById("spelare2").src = fyraData.cards[3].image;
}
//Räknar poängen
function points(){
    //Visar poäng
    dealerP = 0;
    spelareP = 0;
    for(let i = 0; i < 2; i++){
        let value = fyraData.cards[i].value;
        // Omvandla kortets värde till ett numeriskt värde
        if (value === "ACE") {
            dealerP += 11;
        } else if (["KING", "QUEEN", "JACK"].includes(value)) {
            dealerP += 10;
        } else {
            dealerP += Number(value);
        }
    }
    for(let i = 2; i < 4; i++){
        let value = fyraData.cards[i].value;
        // Omvandla kortets värde till ett numeriskt värde
        if (value === "ACE") {
            spelareP += 11;
        } else if (["KING", "QUEEN", "JACK"].includes(value)) {
            spelareP += 10;
        } else {
            spelareP += Number(value);
        }
    }
    document.getElementById("dealerPoints").innerHTML = dealerP;
    document.getElementById("spelarePoints").innerHTML = spelareP;
}
//Spelaren drar sina kort
async function draw(){;
    bett = Number(document.getElementById("bett").value)
    if (bett > Number(localStorage.number) || bett < 1) {
        alert("Du har inte så mycket pengar");
        return;
    }
    //Drar ett nytt kort när man klickar på en knapp
    let draNy = await fetch(`https://deckofcardsapi.com/api/deck/${deckId}/draw/?count=1`)
    let draNyNummer = await draNy.json();
    //Random ass shit
    console.log(draNyNummer.cards[0].code)
    //Slut på random ass shit
    let value = draNyNummer.cards[0].value;
    if (value === "ACE") {
        spelareP += 11;
    } else if (["KING", "QUEEN", "JACK"].includes(value)) {
        spelareP += 10;
    } else {
        spelareP += Number(value);
    }
    document.getElementById("spelarePoints").innerHTML = spelareP;
    if(spelareP > 21){
        bett = Number(document.getElementById("bett").value)
        alert("Du gick över 21!!");
        localStorage.number = Number(localStorage.number) - bett;
        document.getElementById("permaP").innerHTML = ("Pengar: ") + localStorage.number
        kort()
    }
}
//Dealern drar sina kort
async function dealerDraw(){
    if(dealerP > 16){
        slut()
        return;
    }
    while (dealerP < 17 || dealerP < spelareP){
        let ddraNy = await fetch(`https://deckofcardsapi.com/api/deck/${deckId}/draw/?count=1`)
        let ddraNyNummer = await ddraNy.json();
        let value = ddraNyNummer.cards[0].value;
        console.log(ddraNyNummer.cards[0].code)
        if (value === "ACE") {
            dealerP += 11;
        } else if (["KING", "QUEEN", "JACK"].includes(value)) {
            dealerP += 10;
        } else {
            dealerP += Number(value);
        }
        document.getElementById("dealerPoints").innerHTML = dealerP;
        if(dealerP > spelareP){
            if(dealerP > 17){
                break;
            }
        }
    }
    slut()
}
//Bestämmer vem som vinner
function slut(){
    bett = Number(document.getElementById("bett").value)
    if(dealerP > spelareP && dealerP <= 21){
        alert("Dealern vann")
        localStorage.number = Number(localStorage.number) - bett;
        console.log("Dealern vann. Förlorade: " + bett);
        console.log("Du har: " + localStorage.number)
        document.getElementById("permaP").innerHTML = ("Pengar: ") + localStorage.number
        kort()
    }else if(spelareP > dealerP){
        alert("Spelaren (Du) vann!!")
        localStorage.number = Number(localStorage.number) + bett;
        document.getElementById("permaP").innerHTML = ("Pengar: ") + localStorage.number
        kort()
    }else if(spelareP === dealerP){
        alert("Det blev lika")
        kort()
    }else{
        alert("Spelaren (Du) vann!! (Dealern fick över 21)")
        localStorage.number = Number(localStorage.number) + bett;
        document.getElementById("permaP").innerHTML = ("Pengar ") + localStorage.number
        kort()
    }
}
kort()
//slut