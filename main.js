let shuffleRes;
let shuffleData;
let deckId;
let fyra;
let fyraData;
let value;
let dealerP;
let spelareP;
let bett;
let j = -1;
if (!localStorage.number) {
    localStorage.number = 50;
}
//Väntar
function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
//sluta vänta
document.getElementById("permaP").innerHTML = ("Pengar: ") + localStorage.number
async function kort(){
    j = 2;
    // Göm extra dealer-kort
    document.getElementById("kortd3").style.display = "none";
    document.getElementById("kortd4").style.display = "none";
    // Göm extra spelare-kort om du vill
    document.getElementById("kort3").style.display = "none";
    document.getElementById("kort4").style.display = "none";
    //Hämta en kortlek
    shuffleRes = await fetch ("https://deckofcardsapi.com/api/deck/new/shuffle/?deck_count=6");
    shuffleData = await shuffleRes.json();
    deckId = shuffleData.deck_id;
    if (!localStorage.Id){
        localStorage.Id = deckId;
    }
    //Drar 4 start kort
    fyra = await fetch(`https://deckofcardsapi.com/api/deck/${deckId}/draw/?count=6`)
    fyraData = await fyra.json();
    points()
    //Visar korten
    document.getElementById("dealer1").src = fyraData.cards[0].image;
    document.getElementById("dealer2").src = "https://deckofcardsapi.com/static/img/back.png";
    document.getElementById("spelare1").src = fyraData.cards[2].image;
    document.getElementById("spelare2").src = fyraData.cards[3].image;
    document.getElementById("spelare3").src = fyraData.cards[4].image;
    document.getElementById("spelare4").src = fyraData.cards[5].image;
}
//Räknar poängen
function points(){
    //Visar poäng
    dealerP = 0;
    spelareP = 0;
    for(let i = 0; i < 1; i++){
        value = fyraData.cards[i].value;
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
        value = fyraData.cards[i].value;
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
    j += 1;
    console.log(j);
    bett = Number(document.getElementById("bett").value)
    if (bett > Number(localStorage.number) || bett < 1) {
        alert("Du har inte så mycket pengar");
        return;
    }
    //Drar ett nytt kort när man klickar på en knapp
    let draNy = await fetch(`https://deckofcardsapi.com/api/deck/${deckId}/draw/?count=1`)
    let draNyNummer = await draNy.json();
    let value = draNyNummer.cards[0].value;
    if (value === "ACE") {
        spelareP += 11;
    } else if (["KING", "QUEEN", "JACK"].includes(value)) {
        spelareP += 10;
    } else {
        spelareP += Number(value);
    }
    document.getElementById("kort" + j).style.display = "inherit";
    document.getElementById("spelare" + j).src = draNyNummer.cards[0].image;
    document.getElementById("spelarePoints").innerHTML = spelareP;
    if(spelareP > 21){
        bett = Number(document.getElementById("bett").value)
        localStorage.number = Number(localStorage.number) - bett;
        document.getElementById("permaP").innerHTML = ("Pengar: ") + localStorage.number
        alert("Du gick över 21!!");
        kort()
    }
}
//Dealern drar sina kort (dealerDraw)
async function dealerDraw(){
    j = 0;
    document.getElementById("dealer2").src = fyraData.cards[1].image;
    value = fyraData.cards[1].value;
    // Omvandla kortets värde till ett numeriskt värde
    if (value === "ACE") {
        dealerP += 11;
    } else if (["KING", "QUEEN", "JACK"].includes(value)) {
        dealerP += 10;
    } else {
        dealerP += Number(value);
    }
    document.getElementById("dealerPoints").innerHTML = dealerP;
    if(dealerP > 16){
        await wait(1000)
        slut()
        return;
    }
    await wait(1000)
    while (dealerP < 17 || dealerP < spelareP) {
        let ddraNy = await fetch(`https://deckofcardsapi.com/api/deck/${deckId}/draw/?count=1`);
        let ddraNyNummer = await ddraNy.json();
        let nyttKort = ddraNyNummer.cards[0];
        j += 1;
        let dealerKortDiv = document.getElementById("kortd" + (j + 2)); // t.ex. kortd3, kortd4
        let dealerKortImg = document.getElementById("dealer" + (j + 2)); // t.ex. dealer3, dealer4
        if (dealerKortDiv && dealerKortImg) {
            dealerKortDiv.style.display = 'inherit'; // Visa kort-diven
            dealerKortImg.src = nyttKort.image;      // Sätt bild på kortet
        }
        let value = nyttKort.value;
        if (value === "ACE") {
            dealerP += 11;
        } else if (["KING", "QUEEN", "JACK"].includes(value)) {
            dealerP += 10;
        } else {
            dealerP += Number(value);
        }
        document.getElementById("dealerPoints").innerHTML = dealerP;
        await wait(1000);
        if (dealerP > spelareP && dealerP > 16) {
            break;
        }
    }
    slut()
}
//Bestämmer vem som vinner (Slut)
function slut(){
    bett = Number(document.getElementById("bett").value)
    if(dealerP > spelareP && dealerP <= 21){
        alert("Dealern vann")
        localStorage.number = Number(localStorage.number) - bett;
        document.getElementById("permaP").innerHTML = ("Pengar: ") + localStorage.number
        kort()
    }else if(spelareP > dealerP){
        //Du fick mer poäng än Dealern
        alert("Spelaren (Du) vann!!")
        localStorage.number = Number(localStorage.number) + bett;
        document.getElementById("permaP").innerHTML = ("Pengar: ") + localStorage.number
        kort()
    }else if(spelareP === dealerP){
        //Det blev lika
        alert("Det blev lika")
        kort()
    }else{
        //jag vann
        alert("Spelaren (Du) vann!! (Dealern fick över 21)")
        localStorage.number = Number(localStorage.number) + bett;
        document.getElementById("permaP").innerHTML = ("Pengar: ") + localStorage.number
        kort()
    }
}
kort()
//slut