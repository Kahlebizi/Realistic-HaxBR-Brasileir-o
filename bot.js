const { timesBR, getRandomUniform, getUniformByName } = require('./uniformes.js');

let fila = [];
let captains = { red: null, blue: null };
let drafting = false;
let draftQueue = [];
let currentDrafter = 'red';
let draftTimeout = null;
let availablePlayers = [];
let captainSelectionTimeout = null;
let waitingForCaptainPick = false;
let touchHistory = [];
let lastBallSpeed = 0;

const GOAL_MESSAGES = [
    "🔥 {player} meteu um balaço!",
    "🚀 QUE GOLAÇO! {player} acertou um chute absurdo!",
    "⚡ {player} mandou uma pancada!",
    "🎯 Frieza total de {player}!",
    "💥 {player} não perdoou!",
    "🌟 {player} fez um golaço de placa!",
    "🎪 {player} driblou todo mundo e marcou!",
    "💫 {player} colocou no ângulo!",
    "🎯 {player} com muita categoria!",
    "💪 {player} mostrou a que veio!",
    "👑 {player} decidiu o jogo!",
    "🔥 {player} tá em estado de graça!"
];

const ASSIST_MESSAGES = [
    "🎯 Assistência de {assist} para {scorer}!",
    "👀 {assist} achou {scorer} livre!",
    "🎪 {assist} deu um passe genial!",
    "📲 {assist} entregou de bandeja!",
    "🧠 {assist} com visão de jogo!",
    "✨ Passe magistral de {assist}!",
    "🎯 {assist} com categoria!",
    "👁️ {assist} viu onde ninguém viu!",
    "💫 {assist} iluminou o jogo!"
];

const CAPTAIN_MESSAGES = [
    "👑 {player} foi escolhido capitão!",
    "🌟 {player} liderará o time!",
    "⚡ {player} capitão confirmado!",
    "🎯 A responsabilidade é de {player}!",
    "🔥 {player} comandará o time!"
];

const DRAFT_MESSAGES = [
    "📋 {captain} escolheu {player}!",
    "🎯 {captain} selecionou {player}!",
    "👀 {captain} quer {player} no time!",
    "⚡ {captain} chamou {player}!",
    "💪 {captain} confia em {player}!"
];

function getRandomMessage(array) {
    return array[Math.floor(Math.random() * array.length)];
}

function getBallSpeed(room) {
    try {
        let ball = room.getBallPosition();
        if (!ball) return 0;
        let speed = Math.sqrt(ball.x * ball.x + ball.y * ball.y);
        return (speed * 3.6).toFixed(2);
    } catch (e) {
        return 0;
    }
}

function formRandomTeams(room, teamManager) {
    let players = room.getPlayerList();
    let shuffled = [...players].sort(() => Math.random() - 0.5);
    teamManager.clearTeams();

    let numPlayers = shuffled.length;
    let teamSize = 1;
    if (numPlayers >= 6) teamSize = 3;
    else if (numPlayers >= 4) teamSize = 2;
    else if (numPlayers >= 2) teamSize = 1;
    else return;

    let redTeam = [];
    let blueTeam = [];

    shuffled.forEach((p, index) => {
        if (index < teamSize) redTeam.push(p);
        else if (index < teamSize * 2) blueTeam.push(p);
    });

    let extraPlayers = shuffled.slice(teamSize * 2);
    extraPlayers.forEach(p => {
        if (!fila.includes(p.id)) fila.push(p.id);
    });

    redTeam.forEach(p => teamManager.setPlayerTeam(p.id, 'red'));
    blueTeam.forEach(p => teamManager.setPlayerTeam(p.id, 'blue'));

    let redNames = redTeam.map(p => p.name).join(', ');
    let blueNames = blueTeam.map(p => p.name).join(', ');

    room.sendAnnouncement(
        "⚽ TIMES FORMADOS!\n\n" +
        "🔴 Vermelho: " + (redNames || 'Vazio') + "\n" +
        "🔵 Azul: " + (blueNames || 'Vazio') + "\n\n" +
        (extraPlayers.length > 0 ? "📋 " + extraPlayers.length + " jogador(es) na fila" : "Bom jogo!"),
        null,
        0x00FF00,
        "bold"
    );
}

function selectCaptains(room, teamManager) {
    let players = room.getPlayerList();
    let available = players.filter(p => p.team == 0);
    
    if (available.length < 2) {
        room.sendAnnouncement("❌ Não há jogadores suficientes para escolher capitães!", null, 0xFF0000, "bold");
        return false;
    }

    let shuffled = [...available].sort(() => Math.random() - 0.5);
    captains.red = shuffled[0];
    captains.blue = shuffled[1];

    teamManager.setPlayerTeam(captains.red.id, 'red');
    teamManager.setPlayerTeam(captains.blue.id, 'blue');

    let msg1 = getRandomMessage(CAPTAIN_MESSAGES).replace("{player}", captains.red.name);
    let msg2 = getRandomMessage(CAPTAIN_MESSAGES).replace("{player}", captains.blue.name);

    room.sendAnnouncement(
        "👑 CAPITÃES ESCOLHIDOS!\n\n" +
        "🔴 " + msg1 + "\n" +
        "🔵 " + msg2 + "\n\n" +
        "📋 Capitães, escolham seus times! Digitem o nome do jogador ou número da lista.",
        null,
        0xFFD700,
        "bold"
    );

    availablePlayers = players.filter(p => p.team == 0 && p.id != captains.red.id && p.id != captains.blue.id);
    currentDrafter = 'red';
    drafting = true;
    waitingForCaptainPick = true;

    showAvailablePlayers(room);
    startDraftTimer(room);
    return true;
}

function showAvailablePlayers(room) {
    if (!drafting || availablePlayers.length == 0) return;
    
    let list = availablePlayers.map((p, i) => {
        return (i + 1) + ". " + p.name + " (ID: " + p.id + ")";
    }).join('\n');

    let captainName = currentDrafter == 'red' ? captains.red.name : captains.blue.name;
    let teamEmoji = currentDrafter == 'red' ? '🔴' : '🔵';

    room.sendAnnouncement(
        teamEmoji + " " + captainName + ", é sua vez!\n\n" +
        "📋 JOGADORES DISPONÍVEIS:\n" + list + "\n\n" +
        "💡 Digite o nome, abreviação ou número do jogador",
        null,
        0x00BFFF,
        "bold"
    );
}

function startDraftTimer(room) {
    if (draftTimeout) clearTimeout(draftTimeout);
    draftTimeout = setTimeout(() => {
        if (!drafting) return;
        
        let captain = currentDrafter == 'red' ? captains.red : captains.blue;
        room.sendAnnouncement(
            "⏰ " + captain.name + " demorou! Escolhendo automaticamente...",
            null,
            0xFFA500,
            "bold"
        );

        if (availablePlayers.length > 0) {
            let picked = availablePlayers[0];
            pickPlayer(room, captain, picked);
        }
    }, 30000);
}

function pickPlayer(room, captain, player) {
    if (!drafting) return;
    if (draftTimeout) clearTimeout(draftTimeout);

    let team = currentDrafter;
    teamManager.setPlayerTeam(player.id, team);
    availablePlayers = availablePlayers.filter(p => p.id != player.id);

    let msg = getRandomMessage(DRAFT_MESSAGES)
        .replace("{captain}", captain.name)
        .replace("{player}", player.name);

    room.sendAnnouncement("✅ " + msg, null, 0x00FF00, "bold");

    if (availablePlayers.length == 0) {
        finishDraft(room);
        return;
    }

    currentDrafter = currentDrafter == 'red' ? 'blue' : 'red';
    showAvailablePlayers(room);
    startDraftTimer(room);
}

function finishDraft(room) {
    drafting = false;
    waitingForCaptainPick = false;
    if (draftTimeout) clearTimeout(draftTimeout);

    let players = room.getPlayerList();
    let redTeam = players.filter(p => teamManager.getPlayerTeam(p.id) == 'red');
    let blueTeam = players.filter(p => teamManager.getPlayerTeam(p.id) == 'blue');

    let redNames = redTeam.map(p => p.name).join(', ');
    let blueNames = blueTeam.map(p => p.name).join(', ');

    room.sendAnnouncement(
        "🏆 DRAFT FINALIZADO!\n\n" +
        "🔴 Vermelho: " + (redNames || 'Vazio') + "\n" +
        "🔵 Azul: " + (blueNames || 'Vazio') + "\n\n" +
        "Bom jogo!",
        null,
        0xFFD700,
        "bold"
    );
}

function processCaptainPick(room, teamManager, player, message) {
    if (!drafting || !waitingForCaptainPick) return false;
    if (player.id != captains.red.id && player.id != captains.blue.id) {
        room.sendAnnouncement("❌ Apenas os capitães podem escolher!", player.id, 0xFF0000, "bold");
        return false;
    }

    let captain = player;
    let target = null;
    let lowerMsg = message.toLowerCase().trim();

    if (!isNaN(lowerMsg) && parseInt(lowerMsg) > 0) {
        let index = parseInt(lowerMsg) - 1;
        if (index >= 0 && index < availablePlayers.length) {
            target = availablePlayers[index];
        }
    } else {
        target = availablePlayers.find(p => 
            p.name.toLowerCase() == lowerMsg || 
            p.name.toLowerCase().includes(lowerMsg) ||
            p.id == lowerMsg
        );
    }

    if (!target) {
        room.sendAnnouncement("❌ Jogador não encontrado! Use o nome, abreviação ou número.", player.id, 0xFF0000, "bold");
        return false;
    }

    pickPlayer(room, captain, target);
    return true;
}

function autoBalance(room, teamManager) {
    let players = room.getPlayerList();
    if (players.length < 2) {
        teamManager.clearTeams();
        return;
    }

    let totalPlayers = players.length;
    let emJogo = players.filter(p => p.team != 0).length;

    if (totalPlayers >= 8) {
        if (!drafting && emJogo < totalPlayers) {
            selectCaptains(room, teamManager);
        }
    } else {
        if (!drafting) {
            formRandomTeams(room, teamManager);
        }
    }
}

function onPlayerJoin(room, teamManager, database, player) {
    if (!database.getPlayer(player.id)) {
        database.updatePlayer(player.id, { name: player.name });
    }
    
    let playerData = database.getPlayer(player.id);
    let rank = getRank(playerData);
    
    room.sendAnnouncement(
        "👋 Bem-vindo " + rank.emoji + " " + player.name + "!\n📌 Digite !help para ver os comandos",
        player.id,
        0x00BFFF,
        "bold"
    );

    setTimeout(() => {
        autoBalance(room, teamManager);
    }, 1000);
}

function onPlayerLeave(room, teamManager, player) {
    fila = fila.filter(id => id != player.id);
    if (captains.red && captains.red.id == player.id) captains.red = null;
    if (captains.blue && captains.blue.id == player.id) captains.blue = null;
    availablePlayers = availablePlayers.filter(p => p.id != player.id);
    touchHistory = touchHistory.filter(id => id != player.id);

    if (drafting) {
        if (currentDrafter == 'red' && captains.red == null) {
            finishDraft(room);
        } else if (currentDrafter == 'blue' && captains.blue == null) {
            finishDraft(room);
        }
    }

    setTimeout(() => {
        autoBalance(room, teamManager);
    }, 1000);
}

function onPlayerBallKick(room, player) {
    touchHistory.push(player.id);
    if (touchHistory.length > 5) {
        touchHistory.shift();
    }
    lastBallSpeed = getBallSpeed(room);
}

function onTeamGoal(room, database) {
    if (touchHistory.length == 0) return;

    let players = room.getPlayerList();
    let scorerId = touchHistory[touchHistory.length - 1];
    let scorer = players.find(p => p.id == scorerId);

    if (!scorer) return;

    let playerData = database.getPlayer(scorer.id);
    database.updatePlayer(scorer.id, { goals: (playerData.goals || 0) + 1 });

    let message = getRandomMessage(GOAL_MESSAGES);
    message = message.replace("{player}", scorer.name);

    let assistId = touchHistory[touchHistory.length - 2];
    let assist = players.find(p => p.id == assistId);

    if (assist && assist.team == scorer.team && assist.id != scorer.id) {
        let assistData = database.getPlayer(assist.id);
        database.updatePlayer(assist.id, { assists: (assistData.assists || 0) + 1 });
        
        let assistMsg = getRandomMessage(ASSIST_MESSAGES);
        assistMsg = assistMsg.replace("{assist}", assist.name).replace("{scorer}", scorer.name);
        message += "\n" + assistMsg;
    }

    message += "\n⚽ Velocidade: " + lastBallSpeed + " km/h";

    room.sendAnnouncement(message, null, 0xFFD700, "bold");

    touchHistory = [];
    lastBallSpeed = 0;
}

function getRank(data) {
    if (!data) return { emoji: "🤖", name: "Iniciante" };
    let total = (data.goals || 0) + (data.assists || 0);
    if (total < 50) return { emoji: "🤖", name: "Iniciante" };
    if (total < 150) return { emoji: "🥉", name: "Bronze" };
    if (total < 300) return { emoji: "🥈", name: "Prata" };
    if (total < 500) return { emoji: "🥇", name: "Ouro" };
    if (total < 1000) return { emoji: "💎", name: "Diamante" };
    return { emoji: "🌟", name: "Lenda" };
}

function addToQueue(player) {
    if (fila.includes(player.id)) return false;
    fila.push(player.id);
    return true;
}

function removeFromQueue(player) {
    fila = fila.filter(id => id != player.id);
}

function getQueue() {
    return fila;
}

function resetDraft(room, teamManager) {
    drafting = false;
    waitingForCaptainPick = false;
    if (draftTimeout) clearTimeout(draftTimeout);
    captains = { red: null, blue: null };
    availablePlayers = [];
    currentDrafter = 'red';
    teamManager.clearTeams();
    autoBalance(room, teamManager);
}

module.exports = {
    fila,
    captains,
    drafting,
    draftQueue,
    currentDrafter,
    availablePlayers,
    touchHistory,
    lastBallSpeed,
    formRandomTeams,
    selectCaptains,
    showAvailablePlayers,
    pickPlayer,
    finishDraft,
    processCaptainPick,
    autoBalance,
    onPlayerJoin,
    onPlayerLeave,
    onPlayerBallKick,
    onTeamGoal,
    getRank,
    addToQueue,
    removeFromQueue,
    getQueue,
    resetDraft,
    getBallSpeed,
    MAPA_X3
};