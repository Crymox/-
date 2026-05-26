// --- DATABASE WITH CHARACTER DIALOGUE PROFILES ---
const CURRENT_YEAR = 2026;
const officialRecords = [
    // Floor 1
    { name: "John Smith", apt: "101", floorId: "", country: "United States", expires: 2028, floor: 1, greetings: ["Hello there, officer.", "Back from a long day at work."], farewells: ["Have a safe night.", "Thanks, administration duty looks tough."] },
    { name: "Anya Forger", apt: "104", floorId: "", country: "Japan", expires: 2027, floor: 1, greetings: ["Waku waku! I am back!", "Good evening, mister clerk!"], farewells: ["Time to watch cartoons!", "Bye bye!"] },
    { name: "Mia Wong", apt: "110", floorId: "", country: "Singapore", expires: 2030, floor: 1, greetings: ["Hi, just returning from grocery shopping.", "Evening. Quiet night tonight, huh?"], farewells: ["Have a good shift!", "Thank you very much."] },
    { name: "Mei Lin", apt: "115", floorId: "", country: "China", expires: 2029, floor: 1, greetings: ["Ni hao. Good evening.", "Tired day, let me in."], farewells: ["Zai jian.", "Have a quiet night."], anomalyGreetings: ["N-n-ni hao...", "Tired day, let us in."], anomalyFarewells: ["Zai... jian...", "Quiet night forever."] },
    // Floor 2
    { name: "Carlos Ray", apt: "201", floorId: "", country: "Mexico", expires: 2029, floor: 2, greetings: ["Hola! Coming back home.", "Good evening, señor."], farewells: ["Gracias! Pass a good night.", "Adios!"] },
    { name: "Elena Rostova", apt: "205", floorId: "", country: "Russia", expires: 2028, floor: 2, greetings: ["Good evening. Cold outside.", "Hello, returning to my apartment."], farewells: ["Spasibo. Good luck.", "Have a peaceful night."] },
    { name: "Omar Al-Fayed", apt: "208", floorId: "", country: "Egypt", expires: 2027, floor: 2, greetings: ["Peace be upon you. Returning home.", "Hello, long commute today."], farewells: ["Thank you, friend.", "Take care."] },
    { name: "Arthur Pendelton", apt: "210", floorId: "", country: "United Kingdom", expires: 2030, floor: 2, greetings: ["Good evening, mate.", "Rather chilly out."], farewells: ["Cheerio.", "Don't work too hard."], anomalyGreetings: ["Good evening, meat.", "Rather... warm out."], anomalyFarewells: ["Cheer...io.", "Don't blink too hard."] },
    // Floor 3
    { name: "Liam O'Connor", apt: "302", floorId: "", country: "Ireland", expires: 2031, floor: 3, greetings: ["Top of the evening to ya!", "Hello, back from the pub."], farewells: ["Cheers, mate!", "Have a good one!"] },
    { name: "Chloe Dupont", apt: "303", floorId: "", country: "France", expires: 2026, floor: 3, greetings: ["Bonsoir. Requesting entry.", "Hello, I am back from the gallery."], farewells: ["Merci! Au revoir.", "Thank you, have a nice evening."] },
    { name: "Jin Woo", apt: "309", floorId: "", country: "South Korea", expires: 2029, floor: 3, greetings: ["Hello, returning from my training.", "Good evening, clerk."], farewells: ["Work hard.", "Thank you, see you tomorrow."] },
    { name: "Sofia Rossi", apt: "312", floorId: "", country: "Italy", expires: 2028, floor: 3, greetings: ["Buonasera. Finally home.", "Hello. Checking in."], farewells: ["Ciao, thank you.", "Rest well later."], anomalyGreetings: ["Buonasera. Finally yours.", "Hello. Checking you."], anomalyFarewells: ["Ciao... ciao...", "Rest... forever."] },
    // Floor 4
    { name: "Fatima Diallo", apt: "401", floorId: "", country: "Senegal", expires: 2028, floor: 4, greetings: ["Hello, back from the community market.", "Good evening, resident here."], farewells: ["Have a blessed night.", "Thank you, officer."] },
    { name: "Lucas Silva", apt: "407", floorId: "", country: "Brazil", expires: 2027, floor: 4, greetings: ["Hey! Returning to my place.", "Good evening, my friend."], farewells: ["Obrigado! Stay safe.", "Catch you later!"] },
    { name: "Emma Weber", apt: "410", floorId: "", country: "Germany", expires: 2030, floor: 4, greetings: ["Guten Abend. Returning home.", "Hello, everything is in order."], farewells: ["Vielen Dank.", "Have a structured night."] },
    { name: "Kenji Sato", apt: "415", floorId: "", country: "Japan", expires: 2031, floor: 4, greetings: ["Konbanwa. It is Kenji.", "Long shift, back now."], farewells: ["Oyasumi.", "Take care of yourself."], anomalyGreetings: ["Konbanwa. It is... me.", "Long shift, back never."], anomalyFarewells: ["Oya...sumi.", "Take care of ourselves."] }
];

// Fallback pool for broken anomaly dialogues
const chaoticGreetings = ["...Let me inside.", "I live here.", "Open the portal, human."];
const chaoticFarewells = ["...Entering now.", "Compliance acknowledged.", "Goodbye flesh form."];

// --- GAME STATE ---
let currentVisitor = null;
let isLockdown = false;
let visitorActive = false;
let innocentKills = 0;
let sanity = 100;
let coffeeReady = true;
let flickerInterval = null;

// Rush Mode variables
let currentMode = 'standard';
let rushTimerInterval = null;
let rushTimeLeft = 60;

// --- NAVIGATION & UI ---
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(screenId).classList.remove('hidden');
}

function updateHUD() {
    document.getElementById('strike-count').innerText = innocentKills;
    document.getElementById('sanity-fill').style.width = sanity + "%";
    
    if (sanity <= 30) {
        document.getElementById('sanity-fill').style.background = "#ef4444";
    } else {
        document.getElementById('sanity-fill').style.background = "#60a5fa";
    }
}

function abortMatch() {
    stopRushTimer();
    clearVisitorIntervals();
    document.getElementById('quit-overlay').classList.add('hidden');
    document.getElementById('dialogue-container').innerHTML = '';
    showScreen('main-menu');
}

function startLoading(mode = currentMode) {
    currentMode = mode;
    innocentKills = 0;
    sanity = (mode === 'midnight') ? 30 : 100;
    coffeeReady = (mode !== 'midnight');
    
    stopRushTimer();
    let timerDisplay = document.getElementById('timer-display');
    if(currentMode === 'rush') {
        timerDisplay.classList.remove('hidden');
    } else {
        timerDisplay.classList.add('hidden');
    }
    
    updateHUD();
    document.getElementById('dialogue-container').innerHTML = '';
    showScreen('loading-screen');
    setTimeout(() => { showScreen('game-screen'); initGame(); }, 1500);
}

function updateStatus(text) {
    document.getElementById('system-status').innerText = text;
}

function setControlsState(enabled) {
    document.getElementById('red-button').disabled = !enabled;
    document.getElementById('permit-button').disabled = !enabled;
}

function clearVisitorIntervals() {
    if (flickerInterval) {
        clearInterval(flickerInterval);
        flickerInterval = null;
        document.getElementById('room-lights').style.backgroundColor = '';
    }
    document.querySelector('.css-figure-head').classList.remove('hidden');
}

// --- RUSH TIMER LOGIC ---
function startRushTimer() {
    if (currentMode !== 'rush') return;
    clearInterval(rushTimerInterval);
    rushTimeLeft = 60;
    document.getElementById('timer-display').innerText = rushTimeLeft.toFixed(1) + "s";
    
    rushTimerInterval = setInterval(() => {
        rushTimeLeft -= 0.1;
        document.getElementById('timer-display').innerText = rushTimeLeft.toFixed(1) + "s";
        if (rushTimeLeft <= 0) {
            clearInterval(rushTimerInterval);
            gameOver("TIME OUT", "You failed to process the visitor in time.", "Sector compromised by inaction.");
        }
    }, 100);
}

function stopRushTimer() {
    clearInterval(rushTimerInterval);
}

// --- DYNAMIC STACKABLE DIALOGUE ---
function showDialogue(text, duration = 4000) {
    const container = document.getElementById('dialogue-container');
    const box = document.createElement('div');
    box.className = 'dialogue-msg';
    container.prepend(box);
    
    let i = 0;
    let typeInt = setInterval(() => {
        box.innerHTML += text.charAt(i);
        i++;
        if (i >= text.length) {
            clearInterval(typeInt);
            if(duration > 0) {
                setTimeout(() => {
                    box.style.opacity = '0';
                    box.style.transform = 'translateY(-10px) scale(0.95)';
                    setTimeout(() => box.remove(), 500);
                }, duration);
            }
        }
    }, 35);
}

// --- INITIALIZATION ---
function initGame() {
    document.getElementById('room-lights').className = "";
    randomizeFloorIDs();
    setControlsState(false);
    resetDesk();
    updateStatus("Awaiting visitor...");
    setTimeout(spawnVisitor, 2000);
}

function randomizeFloorIDs() {
    let used = new Set();
    officialRecords.forEach(r => {
        let newId;
        do {
            newId = Math.floor(1000000000 + Math.random() * 9000000000).toString();
        } while (used.has(newId));
        used.add(newId);
        r.floorId = newId;
    });
}

function renderRecords() {
    const list = document.getElementById('record-list');
    list.innerHTML = "";
    
    for(let i = 1; i <= 4; i++) {
        list.innerHTML += `<div class="floor-divider">FLOOR ${i}</div>`;
        let floorData = officialRecords.filter(r => r.floor === i);
        
        floorData.forEach(r => {
            let scramble = (sanity < 50 && Math.random() < 0.4);
            let dName = r.name, dApt = r.apt, dId = r.floorId, dCountry = r.country;
            
            if (scramble) {
                dName = officialRecords[Math.floor(Math.random() * officialRecords.length)].name;
                dApt = officialRecords[Math.floor(Math.random() * officialRecords.length)].apt;
                dId = officialRecords[Math.floor(Math.random() * officialRecords.length)].floorId;
                dCountry = officialRecords[Math.floor(Math.random() * officialRecords.length)].country;
            }
            
            list.innerHTML += `<b>${dName}</b> (Apt ${dApt})<br>ID: ${dId} | ${dCountry}<br><hr style="border-top:1px solid #ccc;">`;
        });
    }
}

function resetDesk() {
    document.getElementById('tiny-id').classList.add('doc-away');
    document.getElementById('tiny-req').classList.add('doc-away');
    document.getElementById('white-paper').classList.add('doc-away');
    setTimeout(() => {
        document.getElementById('tiny-id').classList.add('hidden');
        document.getElementById('tiny-req').classList.add('hidden');
        document.getElementById('white-paper').classList.add('hidden');
    }, 500);
    
    let figure = document.getElementById('dark-figure');
    figure.classList.add('hidden');
    figure.classList.remove('slide-in-left', 'slide-out-right', 'fast-slide-in');
    
    document.querySelectorAll('.check-item .box').forEach(box => box.innerText = "[ ]");
    closeAllOverlays();
}

// --- HELPER ANIMATIONS ---
function slideInVisitor() {
    let figure = document.getElementById('dark-figure');
    
    if (currentVisitor && currentVisitor.visualFlaw === 'fast') {
        figure.classList.add('fast-slide-in');
    } else {
        figure.classList.remove('fast-slide-in');
    }
    
    figure.classList.add('slide-in-left');
    figure.classList.remove('hidden', 'slide-out-right');
    void figure.offsetWidth;
    figure.classList.remove('slide-in-left');
}

// --- VISITOR LOGIC ---
function spawnVisitor() {
    if (isLockdown) return;
    setControlsState(false);
    
    if (!coffeeReady && currentMode !== 'midnight') {
        coffeeReady = true;
        showDialogue("*Ding* Coffee machine is ready.", 2500);
    }

    if (Math.random() < 0.12) {
        spawnSpecialGuest();
        return;
    }

    visitorActive = true;
    updateStatus("Visitor at window.");
    let basePerson = officialRecords[Math.floor(Math.random() * officialRecords.length)];
    
    currentVisitor = { 
        ...basePerson, 
        isAnomaly: Math.random() < 0.30, 
        flaws: [],
        forgotID: Math.random() < 0.12, 
        forgotReq: Math.random() < 0.12,
        isVeryHard: false,
        isMambo: false,
        visualFlaw: null
    };

    let selectedGreeting = "";
    let selectedFarewell = "";

    if (currentVisitor.isAnomaly) {
        let anomalyTypeRoll = Math.random();
        let veryHardChance = (currentMode === 'midnight') ? 0.35 : 0.10;
        let mamboChance = 0.05;

        if (anomalyTypeRoll < veryHardChance) {
            currentVisitor.isVeryHard = true;
            let vFlaws = ['fast', 'flicker', 'no_head'];
            currentVisitor.visualFlaw = vFlaws[Math.floor(Math.random() * vFlaws.length)];
            
            selectedGreeting = basePerson.greetings[Math.floor(Math.random() * basePerson.greetings.length)];
            selectedFarewell = basePerson.farewells[Math.floor(Math.random() * basePerson.farewells.length)];
            
        } else if (anomalyTypeRoll < veryHardChance + mamboChance) {
            currentVisitor.isMambo = true;
            selectedGreeting = "Mambo.";
            selectedFarewell = "Mambo.";
            
        } else {
            let possibleFlaws = ['wrong_name', 'font_name', 'lowercase_name', 'wrong_id', 'wrong_country', 'expired', 'wrong_room', 'wrong_greeting', 'wrong_farewell'];
            let numFlaws = Math.floor(Math.random() * 2) + 1; 
            
            for(let i=0; i<numFlaws; i++) {
                let flaw = possibleFlaws[Math.floor(Math.random() * possibleFlaws.length)];
                if (!currentVisitor.flaws.includes(flaw)) currentVisitor.flaws.push(flaw);
            }

            currentVisitor.flaws.forEach(flaw => {
                if (flaw === 'wrong_name') currentVisitor.name = currentVisitor.name.replace(/a|e|i|o|u/, 'x'); 
                if (flaw === 'font_name') currentVisitor.name = `<span class="weird-font">${currentVisitor.name}</span>`;
                if (flaw === 'lowercase_name') currentVisitor.name = currentVisitor.name.charAt(0).toLowerCase() + currentVisitor.name.slice(1);
                if (flaw === 'wrong_id') {
                    let arr = currentVisitor.floorId.split('');
                    arr[arr.length-1] = arr[arr.length-1] === '9' ? '0' : '9'; 
                    currentVisitor.floorId = arr.join('');
                }
                if (flaw === 'wrong_country') currentVisitor.country = "Unknown";
                if (flaw === 'expired') currentVisitor.expires = CURRENT_YEAR - Math.floor(Math.random() * 5 + 1);
                if (flaw === 'wrong_room') currentVisitor.apt = String(Math.floor(Math.random() * 300) + 500);
            });

            if (currentVisitor.flaws.includes('wrong_greeting')) {
                if (basePerson.anomalyGreetings) selectedGreeting = basePerson.anomalyGreetings[Math.floor(Math.random() * basePerson.anomalyGreetings.length)];
                else selectedGreeting = chaoticGreetings[Math.floor(Math.random() * chaoticGreetings.length)];
            } else {
                selectedGreeting = basePerson.greetings[Math.floor(Math.random() * basePerson.greetings.length)];
            }

            if (currentVisitor.flaws.includes('wrong_farewell')) {
                if (basePerson.anomalyFarewells) selectedFarewell = basePerson.anomalyFarewells[Math.floor(Math.random() * basePerson.anomalyFarewells.length)];
                else selectedFarewell = chaoticFarewells[Math.floor(Math.random() * chaoticFarewells.length)];
            } else {
                selectedFarewell = basePerson.farewells[Math.floor(Math.random() * basePerson.farewells.length)];
            }
        }
    } else {
        selectedGreeting = basePerson.greetings[Math.floor(Math.random() * basePerson.greetings.length)];
        selectedFarewell = basePerson.farewells[Math.floor(Math.random() * basePerson.farewells.length)];
    }

    currentVisitor.activeFarewell = selectedFarewell;

    // Apply Mambo Override or Normal Overlays
    if (currentVisitor.isMambo) {
        document.getElementById('id-details').innerHTML = `
            <strong>Name:</strong> Mambo.<br>
            <strong>Country:</strong> Mambo.<br>
            <strong>Exp:</strong> Mambo.
        `;
        document.getElementById('req-details').innerHTML = `
            <strong>Name:</strong> Mambo.<br>
            <strong>Room Number:</strong> Mambo.<br>
            <strong>Floor ID:</strong> Mambo.<br>
            <strong>Purpose:</strong> Mambo.
        `;
    } else {
        document.getElementById('id-details').innerHTML = `
            <strong>Name:</strong> ${currentVisitor.name}<br>
            <strong>Country:</strong> ${currentVisitor.country}<br>
            <strong>Exp:</strong> ${currentVisitor.expires}
        `;
        document.getElementById('req-details').innerHTML = `
            <strong>Name:</strong> ${currentVisitor.name}<br>
            <strong>Room Number:</strong> ${currentVisitor.apt}<br>
            <strong>Floor ID:</strong> ${currentVisitor.floorId}<br>
            <strong>Purpose:</strong> Returning home.
        `;
    }

    // Apply visual conditions
    if (currentVisitor.visualFlaw === 'no_head') {
        document.querySelector('.css-figure-head').classList.add('hidden');
    } else {
        document.querySelector('.css-figure-head').classList.remove('hidden');
    }
    
    if (currentVisitor.visualFlaw === 'flicker') {
        flickerInterval = setInterval(() => {
            let lights = document.getElementById('room-lights');
            lights.style.backgroundColor = 'rgba(0,0,0,0.95)';
            setTimeout(() => { lights.style.backgroundColor = ''; }, 200);
        }, 10000);
    }

    slideInVisitor();
    startRushTimer();

    setTimeout(() => { showDialogue(`"${selectedGreeting}"`); }, 500);

    setTimeout(() => {
        if (!currentVisitor.forgotID) {
            let idEl = document.getElementById('tiny-id');
            idEl.classList.remove('hidden');
            void idEl.offsetWidth;
            idEl.classList.remove('doc-away');
        }

        if (!currentVisitor.forgotReq) {
            let reqEl = document.getElementById('tiny-req');
            reqEl.classList.remove('hidden');
            void reqEl.offsetWidth;
            reqEl.classList.remove('doc-away');
        }

        setControlsState(true);
    }, 1200);
}

// --- SPECIAL GUEST SYSTEM ---
function spawnSpecialGuest() {
    visitorActive = false; 
    setControlsState(false);
    updateStatus("Special Guest Approaching...");
    slideInVisitor();

    let pool = ["DIO", "Wanderer", "Clown"];
    let guest = pool[Math.floor(Math.random() * pool.length)];

    if (guest === "DIO") {
        setTimeout(() => { showDialogue(`"You thought it was a resident checking in, but it was me, DIO!"`); }, 500);
        setTimeout(() => { showDialogue(`"I am collecting exceptional souls for my grand alignment. Join me, clerk."`); }, 3800);
        setTimeout(() => {
            let shard = document.getElementById('arrow-shard');
            shard.classList.remove('hidden');
            void shard.offsetWidth;
            shard.classList.remove('doc-away');
            showDialogue(`*He slides a strange golden item across the desk counters*`);
        }, 7000);
        setTimeout(() => { showDialogue(`"Think well on my offer. Absolute value awaits."`); }, 10500);
        setTimeout(() => {
            document.getElementById('dark-figure').classList.add('slide-out-right');
            setTimeout(() => {
                document.getElementById('dark-figure').classList.add('hidden');
                updateStatus("Guest departed.");
                setTimeout(spawnVisitor, 1500);
            }, 1200);
        }, 13500);
    } else if (guest === "Wanderer") {
        setTimeout(() => { showDialogue(`"Greetings worker. I am just crossing the quadrant."`); }, 500);
        setTimeout(() => { showDialogue(`"Take this chronometer token. It keeps good memory."`); }, 3500);
        setTimeout(() => { showDialogue(`*They slide an old copper token that vanishes into thin air*`); }, 6500);
        setTimeout(() => {
            document.getElementById('dark-figure').classList.add('slide-out-right');
            setTimeout(() => {
                document.getElementById('dark-figure').classList.add('hidden');
                updateStatus("Guest departed.");
                setTimeout(spawnVisitor, 1500);
            }, 1200);
        }, 9000);
    } else if (guest === "Clown") {
        setTimeout(() => { showDialogue(`*He slides a piece of white paper onto the desk.*`); }, 1000);
        setTimeout(() => {
            let paper = document.getElementById('white-paper');
            paper.classList.remove('hidden');
            void paper.offsetWidth;
            paper.classList.remove('doc-away');
        }, 1500);
    }
}

function closeShardOverlay() {
    document.getElementById('shard-overlay').classList.add('hidden');
    let shard = document.getElementById('arrow-shard');
    shard.classList.add('doc-away');
    setTimeout(() => {
        shard.classList.add('hidden');
    }, 500);
}

function submitClownAnswer() {
    let ans = document.getElementById('clown-answer').value;
    document.getElementById('clown-answer').value = '';
    let overlay = document.getElementById('clown-overlay');
    overlay.classList.add('hidden');
    
    let paper = document.getElementById('white-paper');
    paper.classList.add('doc-away');
    setTimeout(() => { paper.classList.add('hidden'); }, 500);

    if (ans == 4) {
        showDialogue(`"You're just another dumbass."`);
    } else if (ans == 8) {
        showDialogue(`*He chuckles and takes the answer gladly.*`);
    } else {
        showDialogue(`*He fell silent.*`);
    }
    
    setTimeout(() => {
        document.getElementById('dark-figure').classList.add('slide-out-right');
        setTimeout(() => {
            document.getElementById('dark-figure').classList.add('hidden');
            updateStatus("Guest departed.");
            setTimeout(spawnVisitor, 1500);
        }, 1200);
    }, 3000);
}

// --- CHECKING & DIALOGUE ---
function cycleCheck(element, type) {
    if (!visitorActive) return;
    
    let box = element.querySelector('.box');
    let currentState = box.innerText;
    box.innerText = currentState === "[ ]" ? "[✔️]" : currentState === "[✔️]" ? "[❌]" : "[ ]";

    if (box.innerText === "[❌]") {
        if (type === 'req') {
            let fixedDoc = false;
            if (currentVisitor.forgotID) {
                showDialogue(`"Oops, my apologies. I forgot to hand over my ID card. Here it is."`);
                currentVisitor.forgotID = false;
                setTimeout(() => {
                    let idEl = document.getElementById('tiny-id');
                    idEl.classList.remove('hidden');
                    void idEl.offsetWidth;
                    idEl.classList.remove('doc-away');
                }, 800);
                fixedDoc = true;
            }
            if (currentVisitor.forgotReq) {
                showDialogue(`"Oh, I see. Let me pull out the entry request form. Here."`);
                currentVisitor.forgotReq = false;
                setTimeout(() => {
                    let reqEl = document.getElementById('tiny-req');
                    reqEl.classList.remove('hidden');
                    void reqEl.offsetWidth;
                    reqEl.classList.remove('doc-away');
                }, 800);
                fixedDoc = true;
            }
            if (fixedDoc) return;
        }

        let validFlawFound = false;
        if (type === 'name' && (currentVisitor.flaws.includes('wrong_name') || currentVisitor.flaws.includes('font_name') || currentVisitor.flaws.includes('lowercase_name'))) validFlawFound = true;
        if (type === 'id' && currentVisitor.flaws.includes('wrong_id')) validFlawFound = true;
        if (type === 'country' && currentVisitor.flaws.includes('wrong_country')) validFlawFound = true;
        if (type === 'date' && currentVisitor.flaws.includes('expired')) validFlawFound = true;
        if (type === 'room' && currentVisitor.flaws.includes('wrong_room')) validFlawFound = true;
        if (currentVisitor.flaws.includes('wrong_greeting') || currentVisitor.flaws.includes('wrong_farewell')) validFlawFound = true;

        if (validFlawFound) {
            let anomalyResponses = [
                "I don't know what you mean.",
                "Printing error. Just a printing error.",
                "Let me in. Let me in now.",
                "Are you sure? I am very human.",
                "The ink was smeared by the rain."
            ];
            showDialogue(`"${anomalyResponses[Math.floor(Math.random() * anomalyResponses.length)]}"`);
        } else {
            let humanResponses = [
                "Is there a problem? It matches your database.",
                "Please hurry, I want to go home.",
                "I assure you, everything is in order."
            ];
            showDialogue(`"${humanResponses[Math.floor(Math.random() * humanResponses.length)]}"`);
        }
    }
}

// --- ACTIONS ---
const flawDescriptions = {
    'wrong_name': "Name spelling was incorrect.",
    'font_name': "ID name typography was forged.",
    'lowercase_name': "Name lacked proper capitalization.",
    'wrong_id': "Floor ID digit mismatch.",
    'wrong_country': "Invalid country of origin.",
    'expired': "ID Card was expired.",
    'wrong_room': "Room Number structural mismatch.",
    'wrong_greeting': "Identity check profile dialogue error.",
    'wrong_farewell': "Identity check farewell structural error."
};

function permitVisitor() {
    if (!visitorActive || isLockdown) return;
    
    stopRushTimer();
    setControlsState(false);
    
    showDialogue(`"${currentVisitor.activeFarewell}"`);
    visitorActive = false;
    
    document.getElementById('tiny-id').classList.add('doc-away');
    if(!document.getElementById('tiny-req').classList.contains('hidden')) {
        document.getElementById('tiny-req').classList.add('doc-away');
    }

    let figure = document.getElementById('dark-figure');
    figure.classList.add('slide-out-right');
    clearVisitorIntervals();
    
    if (currentVisitor.isAnomaly) {
        updateStatus("Permitted...?");
        setTimeout(() => {
            let reasons;
            if (currentVisitor.isVeryHard) reasons = `Missed flaw: Visual anomaly (${currentVisitor.visualFlaw})`;
            else if (currentVisitor.isMambo) reasons = `Missed flaw: Mambo.`;
            else reasons = currentVisitor.flaws.map(f => flawDescriptions[f]).join(" ");
            
            gameOver("SECURITY BREACH", "You permitted an anomaly to enter the facility. Sector 4 has fallen.", reasons);
        }, 3500);
    } else {
        updateStatus("Permitted. Awaiting next.");
        setTimeout(() => {
            resetDesk();
            setTimeout(spawnVisitor, 1800);
        }, 1200);
    }
}

function triggerLockdown() {
    if (!visitorActive || isLockdown) return;
    stopRushTimer();
    setControlsState(false);
    
    let targetIsAnomaly = currentVisitor.isAnomaly;

    if (!targetIsAnomaly) {
        innocentKills++;
        updateHUD();
        if (innocentKills >= 5) {
            gameOver("TERMINATED", "You have purged 5 innocent civilians. You are relieved of duty.", "Excessive civilian casualties.");
            return;
        }
    } else {
        if (currentMode !== 'midnight') {
            sanity -= 15;
            updateHUD();
            if (sanity <= 0) {
                gameOver("MIND SHATTERED", "Your sanity reached 0%. You can no longer distinguish reality.", "Mental deterioration total.");
                return;
            }
        }
    }

    isLockdown = true;
    visitorActive = false;
    updateStatus("PURGE INITIATED.");
    clearVisitorIntervals();
    
    let shutter = document.getElementById('steel-shutter');
    let lights = document.getElementById('room-lights');
    let windowFrame = document.getElementById('window-frame');
    
    lights.classList.add('lockdown-bg');
    shutter.style.transform = 'translateY(0)';
    document.getElementById('dialogue-container').innerHTML = '';
    
    document.getElementById('dark-figure').classList.add('hidden');
    document.getElementById('tiny-id').classList.add('doc-away');
    document.getElementById('tiny-req').classList.add('doc-away');

    setTimeout(() => {
        let bangCount = 0;
        let bangInterval = setInterval(() => {
            windowFrame.classList.add('banging');
            setTimeout(() => windowFrame.classList.remove('banging'), 300);
            bangCount++;
            if(bangCount >= 3) clearInterval(bangInterval);
        }, 1000);
        
        if (targetIsAnomaly) {
            let anomalyScreams = [
                "*UNEARTHLY SCREECHING ECHOES BEHIND STEEL SHUTTER*",
                "*METALLIC CLAWING* CLERK, WE WILL CONVERGE LATER!",
                "*GURGLING ROAR* THIS ENVELOPE WAS TEMPORARY..."
            ];
            showDialogue(anomalyScreams[Math.floor(Math.random() * anomalyScreams.length)]);
        } else {
            let civilianScreams = [
                "Wait, what are you doing?! Open the gate!",
                "NO! PLEASE! I actually live here! AAAAARRGH!",
                "Stop! There is a mistake! Let me out!"
            ];
            showDialogue(civilianScreams[Math.floor(Math.random() * civilianScreams.length)]);
        }
    }, 800);

    setTimeout(() => {
        windowFrame.classList.remove('banging');
        lights.classList.remove('lockdown-bg');
        shutter.style.transform = 'translateY(-100%)';
        updateStatus(targetIsAnomaly ? "Anomaly Cleared." : "Innocent Vaporized.");
        resetDesk();
        isLockdown = false;
        setTimeout(spawnVisitor, 2000);
    }, 3800);
}

function gameOver(title, desc, reasonText) {
    stopRushTimer();
    clearVisitorIntervals();
    document.getElementById('room-lights').classList.add('game-over-bg');
    document.getElementById('go-title').innerText = title;
    document.getElementById('go-desc').innerText = desc;
    document.getElementById('go-reason').innerText = reasonText;
    setTimeout(() => showScreen('game-over-screen'), 1500);
}

function drinkCoffee() {
    if (currentMode === 'midnight') {
        showDialogue("The machine is broken...", 2000);
        return;
    }
    
    if(coffeeReady) {
        sanity = Math.min(100, sanity + 30);
        updateHUD();
        coffeeReady = false;
        showDialogue("*Sip*... I feel slightly better.", 2000);
    } else {
        showDialogue("The pot is empty. Need to wait.", 2000);
    }
}

// --- OVERLAY & DRAGGING (Mouse + Touch) ---
function toggleOverlay(id) {
    let el = document.getElementById(id);
    if (el.classList.contains('hidden')) {
        
        if (id === 'record-overlay') {
            renderRecords();
        }
        
        document.querySelectorAll('.overlay').forEach(o => o.style.zIndex = 50);
        el.style.zIndex = 51;
        el.style.transform = 'none';
        el.style.top = (15 + Math.random() * 5) + '%';
        el.style.left = (10 + Math.random() * 20) + '%';
        el.classList.remove('hidden');
    } else {
        el.classList.add('hidden');
    }
}

function closeAllOverlays() {
    document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'));
}

document.querySelectorAll('.overlay').forEach(overlay => {
    let header = overlay.querySelector('.overlay-header');
    let isDragging = false, startX, startY, initialLeft, initialTop;

    function startDrag(e) {
        if (e.target.classList.contains('close-btn') || e.target.tagName.toLowerCase() === 'button') return;
        isDragging = true;
        let clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        let clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
        startX = clientX; startY = clientY;
        initialLeft = overlay.offsetLeft; initialTop = overlay.offsetTop;
        document.querySelectorAll('.overlay').forEach(o => o.style.zIndex = 50);
        overlay.style.zIndex = 51;
        overlay.style.transform = 'none'; 
    }

    function moveDrag(e) {
        if (!isDragging) return;
        e.preventDefault(); 
        let clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        let clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
        let dx = clientX - startX;
        let dy = clientY - startY;
        overlay.style.left = `${initialLeft + dx}px`;
        overlay.style.top = `${initialTop + dy}px`;
    }

    function stopDrag() { isDragging = false; }

    header.addEventListener('mousedown', startDrag);
    document.addEventListener('mousemove', moveDrag);
    document.addEventListener('mouseup', stopDrag);

    header.addEventListener('touchstart', startDrag, {passive: false});
    document.addEventListener('touchmove', moveDrag, {passive: false});
    document.addEventListener('touchend', stopDrag);
});
