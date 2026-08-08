// =====================================
// REALISTIC HAXBR | BRASILEIRÃO
// Headless Build - Gerado automaticamente
// Versão: 1.0.0
// =====================================

// =====================================
// database.js
// =====================================




class Database {
    constructor() {
        this.filePath = path.join(__dirname, 'data.json');
        this.data = this.load();
    }

    load() {
        try {
            if (fs.existsSync(this.filePath)) {
                let raw = fs.readFileSync(this.filePath, 'utf8');
                return JSON.parse(raw);
            }
        } catch (e) {
            console.log('⚠️ Erro ao carregar DB, criando novo');
        }
        return {
            players: {},
            bans: [],
            stats: {
                totalGoals: 0,
                totalAssists: 0,
                totalMatches: 0
            }
        };
    }

    save() {
        try {
            fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2));
            return true;
        } catch (e) {
            console.error('❌ Erro ao salvar DB:', e);
            return false;
        }
    }

    getPlayer(id) {
        if (!this.data.players[id]) {
            this.data.players[id] = {
                id: id,
                name: '',
                goals: 0,
                assists: 0,
                wins: 0,
                losses: 0,
                matches: 0,
                yellowCards: 0,
                redCards: 0,
                elo: 1200,
                uniform: 'Nenhum',
                joinDate: new Date().toISOString(),
                lastSeen: new Date().toISOString()
            };
        }
        return this.data.players[id];
    }

    getPlayerByName(name) {
        for (let id in this.data.players) {
            if (this.data.players[id].name.toLowerCase() === name.toLowerCase()) {
                return this.data.players[id];
            }
        }
        return null;
    }

    getPlayerIdByName(name) {
        for (let id in this.data.players) {
            if (this.data.players[id].name.toLowerCase() === name.toLowerCase()) {
                return id;
            }
        }
        return null;
    }

    updatePlayer(id, stats) {
        let player = this.getPlayer(id);
        Object.assign(player, stats);
        this.save();
        return player;
    }

    addGoal(id) {
        let player = this.getPlayer(id);
        player.goals = (player.goals || 0) + 1;
        this.data.stats.totalGoals = (this.data.stats.totalGoals || 0) + 1;
        this.save();
        return true;
    }

    addAssist(id) {
        let player = this.getPlayer(id);
        player.assists = (player.assists || 0) + 1;
        this.data.stats.totalAssists = (this.data.stats.totalAssists || 0) + 1;
        this.save();
        return true;
    }

    addWin(id) {
        let player = this.getPlayer(id);
        player.wins = (player.wins || 0) + 1;
        player.matches = (player.matches || 0) + 1;
        this.save();
        return true;
    }

    addLoss(id) {
        let player = this.getPlayer(id);
        player.losses = (player.losses || 0) + 1;
        player.matches = (player.matches || 0) + 1;
        this.save();
        return true;
    }

    addMatch(id) {
        let player = this.getPlayer(id);
        player.matches = (player.matches || 0) + 1;
        this.data.stats.totalMatches = (this.data.stats.totalMatches || 0) + 1;
        this.save();
        return true;
    }

    addYellowCard(id) {
        let player = this.getPlayer(id);
        player.yellowCards = (player.yellowCards || 0) + 1;
        this.save();
        return true;
    }

    addRedCard(id) {
        let player = this.getPlayer(id);
        player.redCards = (player.redCards || 0) + 1;
        this.save();
        return true;
    }

    setUniform(id, uniform) {
        let player = this.getPlayer(id);
        player.uniform = uniform;
        this.save();
        return true;
    }

    getAllPlayers() {
        return Object.values(this.data.players);
    }

    getRanking() {
        let players = this.getAllPlayers();
        return players.sort((a, b) => {
            let ptsA = (a.goals || 0) + (a.assists || 0);
            let ptsB = (b.goals || 0) + (b.assists || 0);
            if (ptsB !== ptsA) return ptsB - ptsA;
            return (b.wins || 0) - (a.wins || 0);
        });
    }

    getTopGoals(limit = 5) {
        let players = this.getAllPlayers();
        return players.sort((a, b) => (b.goals || 0) - (a.goals || 0)).slice(0, limit);
    }

    getTopAssists(limit = 5) {
        let players = this.getAllPlayers();
        return players.sort((a, b) => (b.assists || 0) - (a.assists || 0)).slice(0, limit);
    }

    getStats() {
        return this.data.stats;
    }

    getPlayerCount() {
        return Object.keys(this.data.players).length;
    }

    // ===== BAN SYSTEM =====
    addBan(playerId, playerName, tempo, motivo) {
        let ban = {
            id: playerId,
            name: playerName,
            motivo: motivo || 'Sem motivo',
            tempo: tempo || 0,
            ate: Date.now() + (parseInt(tempo) * 60000),
            data: new Date().toISOString()
        };
        this.data.bans.push(ban);
        this.save();
        return ban;
    }

    removeBan(playerId) {
        this.data.bans = this.data.bans.filter(b => b.id !== playerId);
        this.save();
        return true;
    }

    removeBanByName(name) {
        this.data.bans = this.data.bans.filter(b => b.name.toLowerCase() !== name.toLowerCase());
        this.save();
        return true;
    }

    isBanned(playerId) {
        let now = Date.now();
        this.data.bans = this.data.bans.filter(b => b.ate > now);
        this.save();
        return this.data.bans.some(b => b.id === playerId);
    }

    isBannedByName(name) {
        let now = Date.now();
        this.data.bans = this.data.bans.filter(b => b.ate > now);
        this.save();
        return this.data.bans.some(b => b.name.toLowerCase() === name.toLowerCase());
    }

    getBanInfo(playerId) {
        let now = Date.now();
        this.data.bans = this.data.bans.filter(b => b.ate > now);
        this.save();
        return this.data.bans.find(b => b.id === playerId) || null;
    }

    getBanInfoByName(name) {
        let now = Date.now();
        this.data.bans = this.data.bans.filter(b => b.ate > now);
        this.save();
        return this.data.bans.find(b => b.name.toLowerCase() === name.toLowerCase()) || null;
    }

    getAllBans() {
        let now = Date.now();
        this.data.bans = this.data.bans.filter(b => b.ate > now);
        this.save();
        return this.data.bans;
    }

    // ===== RESET =====
    resetDatabase() {
        this.data = {
            players: {},
            bans: [],
            stats: {
                totalGoals: 0,
                totalAssists: 0,
                totalMatches: 0
            }
        };
        this.save();
        console.log('🔄 Banco de dados resetado!');
        return this.data;
    }

    exportDatabase() {
        return JSON.stringify(this.data, null, 2);
    }

    importDatabase(json) {
        try {
            this.data = JSON.parse(json);
            this.save();
            return true;
        } catch (e) {
            console.error('❌ Erro ao importar DB:', e);
            return false;
        }
    }

    // ===== MIGRAÇÃO =====
    migrateFromOldFormat() {
        let oldData = this.load();
        if (oldData.players) {
            let players = Object.values(oldData.players);
            players.forEach(p => {
                if (!p.id) {
                    let id = 'player_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
                    this.data.players[id] = {
                        id: id,
                        name: p.name || 'Desconhecido',
                        goals: p.goals || 0,
                        assists: p.assists || 0,
                        wins: p.wins || 0,
                        losses: p.losses || 0,
                        matches: p.games || 0,
                        yellowCards: 0,
                        redCards: 0,
                        elo: 1200,
                        uniform: p.uniform || 'Nenhum',
                        joinDate: p.joinDate || new Date().toISOString(),
                        lastSeen: new Date().toISOString()
                    };
                }
            });
            this.save();
            return true;
        }
        return false;
    }
}



// =====================================
// teams.js
// =====================================

let queue = [];
let captains = { red: null, blue: null };
let drafting = false;
let draftQueue = [];
let currentDrafter = 'red';
let draftTimeout = null;
let availablePlayers = [];
let currentTeams = { red: [], blue: [] };
let matchStats = { redGoals: 0, blueGoals: 0 };
let matchInProgress = false;

function addToQueue(player) {
    if (!queue.includes(player.id)) {
        queue.push(player.id);
        return true;
    }
    return false;
}

function removeFromQueue(player) {
    queue = queue.filter(id => id != player.id);
}

function getQueue() {
    return queue;
}

function isInQueue(player) {
    return queue.includes(player.id);
}

function clearQueue() {
    queue = [];
}

function getCurrentTeams() {
    return currentTeams;
}

function getMatchStats() {
    return matchStats;
}

function getGameMode(room) {
    let players = room.getPlayerList().filter(p => p.team != 0);
    let total = players.length;

    if (total >= 6) {
        return { mode: "3x3", players: 3 };
    }
    if (total >= 4) {
        return { mode: "2x2", players: 2 };
    }
    if (total >= 2) {
        return { mode: "1x1", players: 1 };
    }

    return { mode: "Aguardando jogadores", players: 0 };
}

function setPlayerTeam(playerId, team) {
    if (team === 'red') {
        if (!currentTeams.red.includes(playerId)) {
            currentTeams.red.push(playerId);
        }
        currentTeams.blue = currentTeams.blue.filter(id => id !== playerId);
    } else if (team === 'blue') {
        if (!currentTeams.blue.includes(playerId)) {
            currentTeams.blue.push(playerId);
        }
        currentTeams.red = currentTeams.red.filter(id => id !== playerId);
    } else {
        currentTeams.red = currentTeams.red.filter(id => id !== playerId);
        currentTeams.blue = currentTeams.blue.filter(id => id !== playerId);
    }
}

function getPlayerTeam(playerId) {
    if (currentTeams.red.includes(playerId)) return 'red';
    if (currentTeams.blue.includes(playerId)) return 'blue';
    return null;
}

function updateTeams(room) {
    let players = room.getPlayerList();
    players.forEach(p => {
        room.setPlayerTeam(p.id, 0);
    });

    currentTeams.red.forEach(id => {
        room.setPlayerTeam(id, 1);
    });
    currentTeams.blue.forEach(id => {
        room.setPlayerTeam(id, 2);
    });
}

function clearTeams(room) {
    let players = room.getPlayerList();
    players.forEach(p => {
        room.setPlayerTeam(p.id, 0);
    });
    currentTeams.red = [];
    currentTeams.blue = [];
    matchInProgress = false;
}

function formRandomTeams(room) {
    let players = room.getPlayerList();
    let shuffled = [...players].sort(() => Math.random() - 0.5);

    clearTeams(room);

    let numPlayers = shuffled.length;
    let teamSize = 1;

    if (numPlayers >= 6) teamSize = 3;
    else if (numPlayers >= 4) teamSize = 2;
    else if (numPlayers >= 2) teamSize = 1;
    else return;

    let redTeam = [];
    let blueTeam = [];

    shuffled.forEach((p, index) => {
        if (index < teamSize) {
            redTeam.push(p.id);
        } else if (index < teamSize * 2) {
            blueTeam.push(p.id);
        }
    });

    let extraPlayers = shuffled.slice(teamSize * 2);
    extraPlayers.forEach(p => {
        if (!queue.includes(p.id)) {
            queue.push(p.id);
        }
    });

    currentTeams.red = redTeam;
    currentTeams.blue = blueTeam;
    updateTeams(room);

    let redNames = redTeam.map(id => players.find(p => p.id === id)?.name).join(', ');
    let blueNames = blueTeam.map(id => players.find(p => p.id === id)?.name).join(', ');

    room.sendAnnouncement(
        "⚽ TIMES FORMADOS!\n\n" +
        "🔴 Vermelho: " + (redNames || 'Vazio') + "\n" +
        "🔵 Azul: " + (blueNames || 'Vazio') + "\n\n" +
        (extraPlayers.length > 0 ? "📋 " + extraPlayers.length + " jogador(es) na fila" : "Bom jogo!"),
        null,
        0x00FF00,
        "bold"
    );

    matchInProgress = true;
    matchStats.redGoals = 0;
    matchStats.blueGoals = 0;
}

function startDraft(room, captain1, captain2) {
    captains.red = captain1;
    captains.blue = captain2;
    drafting = true;
    currentDrafter = 'red';
    
    let players = room.getPlayerList();
    availablePlayers = players.filter(p => 
        p.id !== captain1.id && 
        p.id !== captain2.id && 
        !currentTeams.red.includes(p.id) && 
        !currentTeams.blue.includes(p.id)
    );

    setPlayerTeam(captain1.id, 'red');
    setPlayerTeam(captain2.id, 'blue');
    updateTeams(room);

    room.sendAnnouncement(
        "👑 DRAFT INICIADO!\n\n" +
        "🔴 Capitão: " + captain1.name + "\n" +
        "🔵 Capitão: " + captain2.name + "\n\n" +
        "📋 " + availablePlayers.length + " jogadores disponíveis",
        null,
        0xFFD700,
        "bold"
    );

    showAvailablePlayers(room);
    startDraftTimer(room);
    return true;
}

function showAvailablePlayers(room) {
    if (!drafting || availablePlayers.length == 0) {
        if (availablePlayers.length == 0 && drafting) {
            finishDraft(room);
        }
        return;
    }
    
    let list = availablePlayers.map((p, i) => {
        return (i + 1) + ". " + p.name;
    }).join('\n');

    let captainName = currentDrafter == 'red' ? captains.red.name : captains.blue.name;
    let teamEmoji = currentDrafter == 'red' ? '🔴' : '🔵';

    room.sendAnnouncement(
        teamEmoji + " " + captainName + ", é sua vez!\n\n" +
        "📋 JOGADORES DISPONÍVEIS:\n" + list + "\n\n" +
        "💡 Digite !pick [nome ou número]",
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
            pickPlayer(room, captain.id, picked.id);
        }
    }, 30000);
}

function pickPlayer(room, captainId, targetId) {
    if (!drafting) return false;
    if (captainId != captains.red?.id && captainId != captains.blue?.id) return false;
    
    let captain = captainId == captains.red.id ? captains.red : captains.blue;
    let target = availablePlayers.find(p => p.id === targetId);
    
    if (!target) return false;

    let team = currentDrafter;
    setPlayerTeam(target.id, team);
    availablePlayers = availablePlayers.filter(p => p.id !== targetId);

    room.sendAnnouncement(
        "✅ " + captain.name + " escolheu " + target.name + "!",
        null,
        0x00FF00,
        "bold"
    );

    if (availablePlayers.length == 0) {
        finishDraft(room);
        return true;
    }

    currentDrafter = currentDrafter == 'red' ? 'blue' : 'red';
    showAvailablePlayers(room);
    startDraftTimer(room);
    return true;
}

function pickPlayerByName(room, captainId, name) {
    if (!drafting) return false;
    if (captainId != captains.red?.id && captainId != captains.blue?.id) return false;

    let target = null;
    let lowerName = name.toLowerCase().trim();

    if (!isNaN(lowerName) && parseInt(lowerName) > 0) {
        let index = parseInt(lowerName) - 1;
        if (index >= 0 && index < availablePlayers.length) {
            target = availablePlayers[index];
        }
    } else {
        target = availablePlayers.find(p => 
            p.name.toLowerCase() === lowerName ||
            p.name.toLowerCase().includes(lowerName)
        );
    }

    if (!target) return false;

    return pickPlayer(room, captainId, target.id);
}

function finishDraft(room) {
    drafting = false;
    if (draftTimeout) clearTimeout(draftTimeout);
    
    updateTeams(room);
    
    let redNames = currentTeams.red.map(id => {
        let p = room.getPlayerList().find(p => p.id === id);
        return p ? p.name : '?';
    }).join(', ');
    
    let blueNames = currentTeams.blue.map(id => {
        let p = room.getPlayerList().find(p => p.id === id);
        return p ? p.name : '?';
    }).join(', ');

    room.sendAnnouncement(
        "🏆 DRAFT FINALIZADO!\n\n" +
        "🔴 Vermelho: " + (redNames || 'Vazio') + "\n" +
        "🔵 Azul: " + (blueNames || 'Vazio') + "\n\n" +
        "Bom jogo!",
        null,
        0xFFD700,
        "bold"
    );

    matchInProgress = true;
    matchStats.redGoals = 0;
    matchStats.blueGoals = 0;
    captains = { red: null, blue: null };
}

function cancelDraft(room) {
    drafting = false;
    if (draftTimeout) clearTimeout(draftTimeout);
    captains = { red: null, blue: null };
    availablePlayers = [];
    currentDrafter = 'red';
    room.sendAnnouncement("❌ Draft cancelado!", null, 0xFF0000, "bold");
}

function endMatch(room, database) {
    let players = room.getPlayerList();
    let winners = matchStats.redGoals > matchStats.blueGoals ? currentTeams.red : currentTeams.blue;
    let losers = matchStats.redGoals < matchStats.blueGoals ? currentTeams.red : currentTeams.blue;

    let winnerNames = winners.map(id => players.find(p => p.id === id)?.name).filter(Boolean);
    let loserNames = losers.map(id => players.find(p => p.id === id)?.name).filter(Boolean);

    if (winnerNames.length > 0 && database) {
        winnerNames.forEach(name => {
            let player = players.find(p => p.name === name);
            if (player) {
                let data = database.getPlayer(player.id);
                database.updatePlayer(player.id, { wins: (data.wins || 0) + 1, matches: (data.matches || 0) + 1 });
            }
        });
        loserNames.forEach(name => {
            let player = players.find(p => p.name === name);
            if (player) {
                let data = database.getPlayer(player.id);
                database.updatePlayer(player.id, { matches: (data.matches || 0) + 1 });
            }
        });

        room.sendAnnouncement(
            "🏆 " + winnerNames.join(', ') + " venceram a partida!\n" +
            "🔴 " + matchStats.redGoals + " x " + matchStats.blueGoals + " 🔵",
            null,
            0xFFD700,
            "bold"
        );
    }

    matchStats.redGoals = 0;
    matchStats.blueGoals = 0;
    matchInProgress = false;
    clearTeams(room);

    setTimeout(() => {
        let playersAtual = room.getPlayerList();
        if (playersAtual.length >= 2) {
            formRandomTeams(room);
        }
    }, 3000);
}

function forceBalance(room) {
    clearTeams(room);
    let players = room.getPlayerList();
    if (players.length >= 8) {
        // Seleciona capitães aleatórios
        let available = players.filter(p => p.team == 0);
        if (available.length >= 2) {
            let shuffled = [...available].sort(() => Math.random() - 0.5);
            startDraft(room, shuffled[0], shuffled[1]);
        }
    } else {
        formRandomTeams(room);
    }
}

function onTeamGoal(room, team) {
    if (team === 1) {
        matchStats.redGoals++;
    } else if (team === 2) {
        matchStats.blueGoals++;
    }

    if (matchStats.redGoals >= 5 || matchStats.blueGoals >= 5) {
        setTimeout(() => endMatch(room), 1000);
    }
}

function onPlayerJoin(room, player) {
    setTimeout(() => {
        let players = room.getPlayerList();
        if (players.length >= 8 && !drafting && !matchInProgress) {
            let available = players.filter(p => p.team == 0);
            if (available.length >= 2) {
                let shuffled = [...available].sort(() => Math.random() - 0.5);
                startDraft(room, shuffled[0], shuffled[1]);
            }
        } else if (players.length >= 2 && !drafting && !matchInProgress) {
            formRandomTeams(room);
        }
    }, 1000);
}

function onPlayerLeave(room, player) {
    removeFromQueue(player);
    currentTeams.red = currentTeams.red.filter(id => id !== player.id);
    currentTeams.blue = currentTeams.blue.filter(id => id !== player.id);
    
    if (captains.red && captains.red.id === player.id) captains.red = null;
    if (captains.blue && captains.blue.id === player.id) captains.blue = null;
    availablePlayers = availablePlayers.filter(p => p.id !== player.id);
    
    updateTeams(room);
    
    if (drafting) {
        if ((currentDrafter == 'red' && !captains.red) || (currentDrafter == 'blue' && !captains.blue)) {
            finishDraft(room);
        }
    }
    
    setTimeout(() => {
        let players = room.getPlayerList();
        if (players.length >= 2 && !drafting && !matchInProgress) {
            if (players.length >= 8) {
                let available = players.filter(p => p.team == 0);
                if (available.length >= 2) {
                    let shuffled = [...available].sort(() => Math.random() - 0.5);
                    startDraft(room, shuffled[0], shuffled[1]);
                }
            } else {
                formRandomTeams(room);
            }
        } else if (players.length < 2) {
            clearTeams(room);
        }
    }, 1000);
}


// =====================================
// uniformes.js
// =====================================

const uniforms = {
    // ===== SÉRIE A 2024 =====
    "Flamengo": {
        colors: [0xE3000B, 0x000000, 0xE3000B],
        textColor: 0xFFFFFF,
        body: "#E3000B",
        legs: "#000000",
        name: "#FFFFFF"
    },
    "Palmeiras": {
        colors: [0x005C29, 0xFFFFFF, 0x005C29],
        textColor: 0xFFFFFF,
        body: "#005C29",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "São Paulo": {
        colors: [0xCC0000, 0xFFFFFF, 0xCC0000],
        textColor: 0x000000,
        body: "#CC0000",
        legs: "#FFFFFF",
        name: "#000000"
    },
    "Corinthians": {
        colors: [0x000000, 0xFFFFFF, 0x000000],
        textColor: 0xFFFFFF,
        body: "#000000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Santos": {
        colors: [0xFFFFFF, 0x000000, 0xFFFFFF],
        textColor: 0x000000,
        body: "#FFFFFF",
        legs: "#000000",
        name: "#000000"
    },
    "Grêmio": {
        colors: [0x00BFFF, 0xFFFFFF, 0x00BFFF],
        textColor: 0xFFFFFF,
        body: "#00BFFF",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Internacional": {
        colors: [0xCC0000, 0xFFFFFF, 0xCC0000],
        textColor: 0xFFFFFF,
        body: "#CC0000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Cruzeiro": {
        colors: [0x0033A0, 0xFFFFFF, 0x0033A0],
        textColor: 0xFFFFFF,
        body: "#0033A0",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Atlético-MG": {
        colors: [0x000000, 0xCC0000, 0x000000],
        textColor: 0xFFFFFF,
        body: "#000000",
        legs: "#CC0000",
        name: "#FFFFFF"
    },
    "Fluminense": {
        colors: [0xCC0000, 0x006600, 0xCC0000],
        textColor: 0xFFFFFF,
        body: "#CC0000",
        legs: "#006600",
        name: "#FFFFFF"
    },
    "Botafogo": {
        colors: [0x000000, 0xFFFFFF, 0x000000],
        textColor: 0xFFFFFF,
        body: "#000000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Vasco": {
        colors: [0x000000, 0xFFFFFF, 0xCC0000],
        textColor: 0xFFFFFF,
        body: "#000000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Bahia": {
        colors: [0x0033A0, 0xCC0000, 0x0033A0],
        textColor: 0xFFFFFF,
        body: "#0033A0",
        legs: "#CC0000",
        name: "#FFFFFF"
    },
    "Athletico-PR": {
        colors: [0xCC0000, 0x000000, 0xCC0000],
        textColor: 0xFFFFFF,
        body: "#CC0000",
        legs: "#000000",
        name: "#FFFFFF"
    },
    "Ceará": {
        colors: [0x000000, 0xFFFFFF, 0x000000],
        textColor: 0xFFFFFF,
        body: "#000000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Fortaleza": {
        colors: [0x0033A0, 0xFFFFFF, 0x0033A0],
        textColor: 0xFFFFFF,
        body: "#0033A0",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Goiás": {
        colors: [0x006600, 0xFFFFFF, 0x006600],
        textColor: 0xFFFFFF,
        body: "#006600",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Sport": {
        colors: [0xCC0000, 0x000000, 0xCC0000],
        textColor: 0xFFFFFF,
        body: "#CC0000",
        legs: "#000000",
        name: "#FFFFFF"
    },
    "Coritiba": {
        colors: [0x006600, 0xFFFFFF, 0x006600],
        textColor: 0xFFFFFF,
        body: "#006600",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "América-MG": {
        colors: [0x006600, 0xFFFFFF, 0x006600],
        textColor: 0xFFFFFF,
        body: "#006600",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Juventude": {
        colors: [0x006600, 0xFFFFFF, 0x006600],
        textColor: 0xFFFFFF,
        body: "#006600",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Criciúma": {
        colors: [0x000000, 0xFFFFFF, 0x000000],
        textColor: 0xFFFFFF,
        body: "#000000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Figueirense": {
        colors: [0x000000, 0xFFFFFF, 0x000000],
        textColor: 0xFFFFFF,
        body: "#000000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Avaí": {
        colors: [0x0033A0, 0xFFFFFF, 0x0033A0],
        textColor: 0xFFFFFF,
        body: "#0033A0",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Chapecoense": {
        colors: [0x006600, 0xFFFFFF, 0x006600],
        textColor: 0xFFFFFF,
        body: "#006600",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Ponte Preta": {
        colors: [0x000000, 0xFFFFFF, 0x000000],
        textColor: 0xFFFFFF,
        body: "#000000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Guarani": {
        colors: [0x000000, 0xFFFFFF, 0x000000],
        textColor: 0xFFFFFF,
        body: "#000000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Vila Nova": {
        colors: [0xCC0000, 0xFFFFFF, 0xCC0000],
        textColor: 0xFFFFFF,
        body: "#CC0000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Remo": {
        colors: [0x0033A0, 0xFFFFFF, 0x0033A0],
        textColor: 0xFFFFFF,
        body: "#0033A0",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Paysandu": {
        colors: [0x0033A0, 0xFFFFFF, 0x0033A0],
        textColor: 0xFFFFFF,
        body: "#0033A0",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Náutico": {
        colors: [0xCC0000, 0xFFFFFF, 0xCC0000],
        textColor: 0xFFFFFF,
        body: "#CC0000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Santa Cruz": {
        colors: [0x000000, 0xFFFFFF, 0x000000],
        textColor: 0xFFFFFF,
        body: "#000000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Londrina": {
        colors: [0x0033A0, 0xFFFFFF, 0x0033A0],
        textColor: 0xFFFFFF,
        body: "#0033A0",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Brasiliense": {
        colors: [0xCC0000, 0x006600, 0xCC0000],
        textColor: 0xFFFFFF,
        body: "#CC0000",
        legs: "#006600",
        name: "#FFFFFF"
    },
    "Gama": {
        colors: [0x0033A0, 0xCC0000, 0x0033A0],
        textColor: 0xFFFFFF,
        body: "#0033A0",
        legs: "#CC0000",
        name: "#FFFFFF"
    },
    "Sampaio Corrêa": {
        colors: [0x000000, 0xFFFFFF, 0x000000],
        textColor: 0xFFFFFF,
        body: "#000000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Moto Club": {
        colors: [0xCC0000, 0x000000, 0xCC0000],
        textColor: 0xFFFFFF,
        body: "#CC0000",
        legs: "#000000",
        name: "#FFFFFF"
    },
    "River-PI": {
        colors: [0xCC0000, 0xFFFFFF, 0xCC0000],
        textColor: 0xFFFFFF,
        body: "#CC0000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Floresta": {
        colors: [0x006600, 0xFFFFFF, 0x006600],
        textColor: 0xFFFFFF,
        body: "#006600",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Tombense": {
        colors: [0xCC0000, 0xFFFFFF, 0xCC0000],
        textColor: 0xFFFFFF,
        body: "#CC0000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Brusque": {
        colors: [0x0033A0, 0xFFFFFF, 0x0033A0],
        textColor: 0xFFFFFF,
        body: "#0033A0",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Operário-PR": {
        colors: [0xCC0000, 0xFFFFFF, 0xCC0000],
        textColor: 0xFFFFFF,
        body: "#CC0000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "São José-RS": {
        colors: [0x0033A0, 0xFFFFFF, 0x0033A0],
        textColor: 0xFFFFFF,
        body: "#0033A0",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Pelotas": {
        colors: [0x000000, 0xFFFFFF, 0x000000],
        textColor: 0xFFFFFF,
        body: "#000000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Brasil de Pelotas": {
        colors: [0xCC0000, 0xFFFFFF, 0xCC0000],
        textColor: 0xFFFFFF,
        body: "#CC0000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Novo Hamburgo": {
        colors: [0x0033A0, 0xFFFFFF, 0x0033A0],
        textColor: 0xFFFFFF,
        body: "#0033A0",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Juventus-SP": {
        colors: [0x000000, 0xFFFFFF, 0x000000],
        textColor: 0xFFFFFF,
        body: "#000000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Portuguesa": {
        colors: [0xCC0000, 0x006600, 0xCC0000],
        textColor: 0xFFFFFF,
        body: "#CC0000",
        legs: "#006600",
        name: "#FFFFFF"
    },
    "Bragantino": {
        colors: [0xCC0000, 0xFFFFFF, 0xCC0000],
        textColor: 0xFFFFFF,
        body: "#CC0000",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "Cuiabá": {
        colors: [0x006600, 0xFFFFFF, 0x006600],
        textColor: 0xFFFFFF,
        body: "#006600",
        legs: "#FFFFFF",
        name: "#FFFFFF"
    },
    "RBD": {
        colors: [0xCC0000, 0x000000, 0xCC0000],
        textColor: 0xFFFFFF,
        body: "#CC0000",
        legs: "#000000",
        name: "#FFFFFF"
    }
};

function getRandomUniform() {
    let list = Object.keys(uniforms);
    return list[Math.floor(Math.random() * list.length)];
}

function getUniformList() {
    return Object.keys(uniforms);
}

function getUniform(name) {
    return uniforms[name] || null;
}

function setUniform(room, player, uniformName) {
    if (!uniforms[uniformName]) {
        return false;
    }

    let kit = uniforms[uniformName];

    if (kit.colors && kit.colors.length > 0) {
        room.setPlayerDiscProperties(player.id, {
            color: kit.colors[0],
            color2: kit.colors[1] || kit.colors[0],
            color3: kit.colors[2] || kit.colors[0]
        });
    }

    return true;
}

function getUniformColor(uniformName) {
    let kit = uniforms[uniformName];
    return kit ? kit.colors[0] : null;
}

function getUniformTextColor(uniformName) {
    let kit = uniforms[uniformName];
    return kit ? kit.textColor : 0xFFFFFF;
}

function searchUniform(search) {
    let results = [];
    let searchLower = search.toLowerCase();

    for (let key of Object.keys(uniforms)) {
        if (key.toLowerCase().includes(searchLower)) {
            results.push(key);
        }
    }

    return results;
}


// =====================================
// ballphysic.js
// =====================================

class BallPhysics {
    constructor() {
        this.chargingPlayers = {};
        this.curvePlayers = {};
        this.fakeShotPlayers = {};
        this.dribbleCooldown = {};
        this.tackleCooldown = {};
        this.maxChargeTime = 2000;
        this.minKickPower = 5.2;
        this.maxKickPower = 15;
        this.fakeShotDelay = 150;
        this.dribbleDuration = 300;
        this.tackleDuration = 200;
        this.cooldownTime = 5000;
    }

    startCharge(playerId) {
        if (!this.chargingPlayers[playerId]) {
            this.chargingPlayers[playerId] = {
                startTime: Date.now(),
                chargeTime: 0,
                power: this.minKickPower
            };
        }
        return true;
    }

    updateCharge(playerId) {
        if (!this.chargingPlayers[playerId]) return null;
        
        let charge = this.chargingPlayers[playerId];
        let elapsed = Date.now() - charge.startTime;
        charge.chargeTime = Math.min(elapsed, this.maxChargeTime);
        
        let progress = charge.chargeTime / this.maxChargeTime;
        charge.power = this.minKickPower + (this.maxKickPower - this.minKickPower) * progress;
        
        return {
            chargeTime: charge.chargeTime,
            power: charge.power,
            progress: progress
        };
    }

    getChargeInfo(playerId) {
        if (!this.chargingPlayers[playerId]) return null;
        return this.chargingPlayers[playerId];
    }

    releaseShot(playerId) {
        if (!this.chargingPlayers[playerId]) return null;
        
        let charge = this.chargingPlayers[playerId];
        let result = {
            power: charge.power,
            chargeTime: charge.chargeTime,
            hasCurve: this.curvePlayers[playerId] || false
        };

        if (this.curvePlayers[playerId]) {
            let curvePower = this.calculateCurve(charge.chargeTime);
            result.curve = curvePower;
            result.curveTiming = this.getCurveTiming(charge.chargeTime);
            delete this.curvePlayers[playerId];
        }

        delete this.chargingPlayers[playerId];
        return result;
    }

    cancelShot(playerId) {
        delete this.chargingPlayers[playerId];
        delete this.curvePlayers[playerId];
        delete this.fakeShotPlayers[playerId];
    }

    startCurve(playerId) {
        if (this.chargingPlayers[playerId]) {
            this.curvePlayers[playerId] = true;
            return true;
        }
        return false;
    }

    stopCurve(playerId) {
        delete this.curvePlayers[playerId];
    }

    calculateCurve(chargeTime) {
        let progress = Math.min(chargeTime / this.maxChargeTime, 1);
        return 0.8 * progress;
    }

    getCurveTiming(chargeTime) {
        let progress = Math.min(chargeTime / this.maxChargeTime, 1);
        if (progress < 0.25) return { start: 0.7, intensity: 0.3 };
        if (progress < 0.5) return { start: 0.5, intensity: 0.5 };
        if (progress < 0.75) return { start: 0.3, intensity: 0.7 };
        return { start: 0.1, intensity: 1.0 };
    }

    startFakeShot(playerId) {
        if (!this.chargingPlayers[playerId]) return false;
        if (this.fakeShotPlayers[playerId]) return false;
        
        this.fakeShotPlayers[playerId] = {
            startTime: Date.now(),
            active: true
        };

        setTimeout(() => {
            if (this.fakeShotPlayers[playerId]) {
                this.fakeShotPlayers[playerId].active = false;
            }
        }, this.fakeShotDelay);

        return true;
    }

    isFakeShotActive(playerId) {
        if (!this.fakeShotPlayers[playerId]) return false;
        return this.fakeShotPlayers[playerId].active;
    }

    clearFakeShot(playerId) {
        delete this.fakeShotPlayers[playerId];
    }

    startDribble(playerId) {
        let now = Date.now();
        if (this.dribbleCooldown[playerId] && this.dribbleCooldown[playerId] > now) {
            return { success: false, cooldown: this.dribbleCooldown[playerId] - now };
        }

        this.dribbleCooldown[playerId] = now + this.cooldownTime;
        
        return {
            success: true,
            duration: this.dribbleDuration,
            cooldown: this.cooldownTime
        };
    }

    isDribbleReady(playerId) {
        let now = Date.now();
        if (!this.dribbleCooldown[playerId]) return true;
        return this.dribbleCooldown[playerId] <= now;
    }

    getDribbleCooldown(playerId) {
        let now = Date.now();
        if (!this.dribbleCooldown[playerId]) return 0;
        return Math.max(0, this.dribbleCooldown[playerId] - now);
    }

    startTackle(playerId) {
        let now = Date.now();
        if (this.tackleCooldown[playerId] && this.tackleCooldown[playerId] > now) {
            return { success: false, cooldown: this.tackleCooldown[playerId] - now };
        }

        this.tackleCooldown[playerId] = now + this.cooldownTime;
        
        return {
            success: true,
            duration: this.tackleDuration,
            cooldown: this.cooldownTime
        };
    }

    isTackleReady(playerId) {
        let now = Date.now();
        if (!this.tackleCooldown[playerId]) return true;
        return this.tackleCooldown[playerId] <= now;
    }

    getTackleCooldown(playerId) {
        let now = Date.now();
        if (!this.tackleCooldown[playerId]) return 0;
        return Math.max(0, this.tackleCooldown[playerId] - now);
    }

    applyCurveToBall(ball, direction, curvePower, timing) {
        if (curvePower <= 0) return null;
        
        let perpendicularX = -direction.y;
        let perpendicularY = direction.x;
        
        let normalized = Math.min(curvePower / 0.8, 1);
        let intensity = timing.intensity * normalized;
        
        return {
            velocityX: perpendicularX * intensity * 0.3,
            velocityY: perpendicularY * intensity * 0.3,
            startProgress: timing.start
        };
    }

    isCharging(playerId) {
        return !!this.chargingPlayers[playerId];
    }

    isCurving(playerId) {
        return !!this.curvePlayers[playerId];
    }

    clearAll(playerId) {
        delete this.chargingPlayers[playerId];
        delete this.curvePlayers[playerId];
        delete this.fakeShotPlayers[playerId];
    }

    getStats() {
        return {
            charging: Object.keys(this.chargingPlayers).length,
            curving: Object.keys(this.curvePlayers).length,
            fakeShots: Object.keys(this.fakeShotPlayers).length
        };
    }
}


// =====================================
// bot.js
// =====================================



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


// =====================================
// commands.js
// =====================================

function setupCommands(room, database, teamManager, ballPhysics, botSystem, uniforms) {

    room.onPlayerChat = function(player, message) {
        let args = message.split(" ");
        let command = args[0].toLowerCase();

        if (command == "!help") {
            room.sendAnnouncement(
                "📌 COMANDOS REALISTIC HAXBR:\n\n" +
                "!perfil / !profile - Ver seu perfil\n" +
                "!rank - Top 5 jogadores\n" +
                "!topgols - Maiores artilheiros\n" +
                "!topassists - Maiores assistentes\n" +
                "!stats - Estatísticas da sala\n" +
                "!stats [nome] - Estatísticas de um jogador\n" +
                "!uni [nome] - Mudar uniforme\n" +
                "!unilist - Ver uniformes disponíveis\n\n" +
                "👑 ADMIN:\n" +
                "!kick [nome] - Expulsar jogador\n" +
                "!clear - Limpar chat\n" +
                "!setprofile [nome] [goals/assists] [quantidade]\n" +
                "!ban [nome] [tempo] [motivo] - Banir jogador\n" +
                "!unban [nome] - Desbanir jogador",
                player.id,
                0x00BFFF,
                "bold"
            );
            return false;
        }

        if (command == "!perfil" || command == "!profile") {
            let data = database.getPlayer(player.id);
            if (!data) {
                database.updatePlayer(player.id, { name: player.name });
                data = database.getPlayer(player.id);
            }

            let rank = botSystem.getRank(data);

            room.sendAnnouncement(
                "👤 PERFIL DE " + player.name + "\n\n" +
                rank.emoji + " Rank: " + rank.name + "\n" +
                "⚽ Gols: " + (data.goals || 0) + "\n" +
                "🎯 Assistências: " + (data.assists || 0) + "\n" +
                "🏆 Vitórias: " + (data.wins || 0) + "\n" +
                "❌ Derrotas: " + (data.losses || 0) + "\n" +
                "📊 Partidas: " + (data.matches || 0) + "\n" +
                "📈 Win Rate: " + (data.matches > 0 ? Math.round((data.wins || 0) / data.matches * 100) : 0) + "%",
                player.id,
                0x00BFFF,
                "bold"
            );
            return false;
        }

        if (command == "!rank" || command == "!ranking") {
            let ranking = database.getRanking();
            let text = "🏆 TOP 5 JOGADORES:\n\n";

            ranking.slice(0, 5).forEach(function(data, index) {
                let rank = botSystem.getRank(data);
                let pts = (data.goals || 0) + (data.assists || 0);
                text += (index + 1) + ". " + rank.emoji + " " + data.name + " - " + pts + " pts\n";
            });

            room.sendAnnouncement(text, player.id, 0xFFD700, "bold");
            return false;
        }

        if (command == "!topgols") {
            let ranking = database.getRanking();
            let sorted = ranking.sort((a, b) => (b.goals || 0) - (a.goals || 0));
            let text = "⚽ TOP 5 ARTILHEIROS:\n\n";
            sorted.slice(0, 5).forEach(function(data, index) {
                text += (index + 1) + ". " + data.name + " - " + (data.goals || 0) + " gols\n";
            });
            room.sendAnnouncement(text, player.id, 0xFFD700, "bold");
            return false;
        }

        if (command == "!topassists") {
            let ranking = database.getRanking();
            let sorted = ranking.sort((a, b) => (b.assists || 0) - (a.assists || 0));
            let text = "🎯 TOP 5 ASSISTENTES:\n\n";
            sorted.slice(0, 5).forEach(function(data, index) {
                text += (index + 1) + ". " + data.name + " - " + (data.assists || 0) + " assistências\n";
            });
            room.sendAnnouncement(text, player.id, 0xFFD700, "bold");
            return false;
        }

        if (command == "!stats") {
            let targetName = args.slice(1).join(' ');
            
            if (targetName) {
                let allPlayers = database.getRanking();
                let target = allPlayers.find(p => p.name.toLowerCase() === targetName.toLowerCase());
                if (!target) {
                    room.sendAnnouncement('❌ Jogador não encontrado!', player.id, 0xFF0000, "bold");
                    return false;
                }
                let rank = botSystem.getRank(target);
                room.sendAnnouncement(
                    "📊 ESTATÍSTICAS DE " + target.name + ":\n\n" +
                    rank.emoji + " Rank: " + rank.name + "\n" +
                    "⚽ Gols: " + (target.goals || 0) + "\n" +
                    "🎯 Assistências: " + (target.assists || 0) + "\n" +
                    "🏆 Vitórias: " + (target.wins || 0) + "\n" +
                    "❌ Derrotas: " + (target.losses || 0) + "\n" +
                    "📊 Partidas: " + (target.matches || 0) + "\n" +
                    "📈 Win Rate: " + (target.matches > 0 ? Math.round((target.wins || 0) / target.matches * 100) : 0) + "%",
                    player.id,
                    0x00BFFF,
                    "bold"
                );
            } else {
                let data = database.getPlayer(player.id);
                let rank = botSystem.getRank(data);
                let allPlayers = database.getRanking();
                let position = allPlayers.findIndex(p => p.id === player.id) + 1;
                
                room.sendAnnouncement(
                    "📊 SUAS ESTATÍSTICAS:\n\n" +
                    "📍 Posição: #" + position + "\n" +
                    rank.emoji + " Rank: " + rank.name + "\n" +
                    "⚽ Gols: " + (data.goals || 0) + "\n" +
                    "🎯 Assistências: " + (data.assists || 0) + "\n" +
                    "🏆 Vitórias: " + (data.wins || 0) + "\n" +
                    "❌ Derrotas: " + (data.losses || 0) + "\n" +
                    "📊 Partidas: " + (data.matches || 0) + "\n" +
                    "📈 Win Rate: " + (data.matches > 0 ? Math.round((data.wins || 0) / data.matches * 100) : 0) + "%\n" +
                    "👥 Total de Jogadores: " + allPlayers.length,
                    player.id,
                    0x00BFFF,
                    "bold"
                );
            }
            return false;
        }

        if (command == "!uni" || command == "!uniforme") {
            let uniName = args.slice(1).join(" ");
            if (!uniName) {
                room.sendAnnouncement("👕 Use: !uni NomeDoTime (Ex: Flamengo)", player.id, 0xFFA500, "bold");
                return false;
            }
            let success = uniforms.setUniform(room, player, uniName);
            if (success) {
                room.sendAnnouncement("👕 Uniforme alterado para " + uniName + "!", player.id, 0x00FF00, "bold");
            } else {
                let list = uniforms.getUniformList();
                room.sendAnnouncement("❌ Uniforme não encontrado!\n\nTimes disponíveis:\n" + list, player.id, 0xFF0000, "bold");
            }
            return false;
        }

        if (command == "!unilist") {
            let list = uniforms.getUniformList();
            room.sendAnnouncement("👕 UNIFORMES DISPONÍVEIS:\n\n" + list, player.id, 0x00BFFF, "bold");
            return false;
        }

        if (command == "!kick" && player.admin) {
            let targetName = args.slice(1).join(' ');
            if (!targetName) {
                room.sendAnnouncement('🚫 Use: !kick nome_do_jogador', player.id, 0xFFA500, "bold");
                return false;
            }
            let players = room.getPlayerList();
            let target = players.find(p => p.name.toLowerCase() === targetName.toLowerCase());
            if (target) {
                room.kickPlayer(target.id, 'Expulso por admin', false);
                room.sendAnnouncement('🚫 ' + target.name + ' foi expulso!', null, 0xFF0000, "bold");
            } else {
                room.sendAnnouncement('❌ Jogador não encontrado!', player.id, 0xFF0000, "bold");
            }
            return false;
        }

        if (command == "!clear" && player.admin) {
            let players = room.getPlayerList();
            players.forEach(function(p) {
                room.sendAnnouncement('', p.id);
            });
            room.sendAnnouncement('🧹 Chat limpo por ' + player.name + '!', null, 0x00FF00, "bold");
            return false;
        }

        if (command == "!setprofile" && player.admin) {
            let targetName = args[1];
            let stat = args[2];
            let amount = parseInt(args[3]);

            if (!targetName || !stat || isNaN(amount)) {
                room.sendAnnouncement('⚙️ Use: !setprofile [nome] [goals/assists] [quantidade]', player.id, 0xFFA500, "bold");
                return false;
            }

            let allPlayers = database.getRanking();
            let target = allPlayers.find(p => p.name.toLowerCase() === targetName.toLowerCase());
            if (!target) {
                room.sendAnnouncement('❌ Jogador não encontrado!', player.id, 0xFF0000, "bold");
                return false;
            }

            if (stat.toLowerCase() === 'goals') {
                database.updatePlayer(target.id, { goals: amount });
                room.sendAnnouncement('⚽ Gols de ' + target.name + ' alterados para ' + amount + '!', null, 0x00FF00, "bold");
            } else if (stat.toLowerCase() === 'assists') {
                database.updatePlayer(target.id, { assists: amount });
                room.sendAnnouncement('🎯 Assistências de ' + target.name + ' alteradas para ' + amount + '!', null, 0x00FF00, "bold");
            } else {
                room.sendAnnouncement('❌ Estatística inválida! Use goals ou assists', player.id, 0xFF0000, "bold");
            }
            return false;
        }

        if (command == "!ban" && player.admin) {
            let targetName = args[1];
            let tempo = args[2];
            let motivo = args.slice(3).join(' ') || 'Sem motivo';

            if (!targetName || !tempo) {
                room.sendAnnouncement('🚫 Use: !ban [nome] [tempo em minutos] [motivo]', player.id, 0xFFA500, "bold");
                return false;
            }

            let players = room.getPlayerList();
            let target = players.find(p => p.name.toLowerCase() === targetName.toLowerCase());
            if (!target) {
                room.sendAnnouncement('❌ Jogador não encontrado!', player.id, 0xFF0000, "bold");
                return false;
            }

            let tempoMs = parseInt(tempo) * 60000;
            room.kickPlayer(target.id, 'Banido: ' + motivo, false);

            let banData = {
                id: target.id,
                name: target.name,
                motivo: motivo,
                tempo: tempo,
                ate: Date.now() + tempoMs
            };

            let bans = database.data.bans || [];
            bans.push(banData);
            database.data.bans = bans;
            database.save();

            room.sendAnnouncement(
                '🚫 ' + target.name + ' foi banido!\n' +
                '⏰ Tempo: ' + tempo + ' minutos\n' +
                '📝 Motivo: ' + motivo,
                null,
                0xFF0000,
                "bold"
            );

            setTimeout(function() {
                let bansAtual = database.data.bans || [];
                bansAtual = bansAtual.filter(b => b.id !== target.id);
                database.data.bans = bansAtual;
                database.save();
                room.sendAnnouncement('✅ ' + target.name + ' foi desbanido automaticamente!', null, 0x00FF00, "bold");
            }, tempoMs);

            return false;
        }

        if (command == "!unban" && player.admin) {
            let targetName = args.slice(1).join(' ');
            if (!targetName) {
                room.sendAnnouncement('✅ Use: !unban [nome]', player.id, 0xFFA500, "bold");
                return false;
            }

            let bans = database.data.bans || [];
            let banIndex = bans.findIndex(b => b.name.toLowerCase() === targetName.toLowerCase());
            if (banIndex === -1) {
                room.sendAnnouncement('❌ Jogador não está banido!', player.id, 0xFF0000, "bold");
                return false;
            }

            bans.splice(banIndex, 1);
            database.data.bans = bans;
            database.save();

            room.sendAnnouncement('✅ ' + targetName + ' foi desbanido!', null, 0x00FF00, "bold");
            return false;
        }

        return true;
    };
}


// =====================================
// index.js
// =====================================









const CONFIG = {
    roomName: "Realistic HaxBR | Brasileirão",
    maxPlayers: 20,
    password: "",
    token: "",
    public: true,
    geo: { code: "BR" }
};

const MAPA = {
    "name": "Futsal X7 by FAH from HaxMaps",
    "canBeStored": false,
    "width": 1265,
    "height": 630,
    "bg": { "type": "hockey" },
    "vertexes": [
        {"x":0,"y":-631,"bCoef":0,"cMask":["red","blue"],"cGroup":["redKO","blueKO"]},
        {"x":0,"y":-600,"bCoef":0.1,"cMask":["red","blue"],"cGroup":["redKO","blueKO"]},
        {"x":-1200,"y":-120,"bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","curve":0,"color":"ffffff","pos":[-700,-80]},
        {"x":-1235,"y":-120,"bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","curve":0,"color":"ffffff","pos":[-700,-80]},
        {"x":-1235,"y":120,"bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","curve":0,"color":"ffffff","pos":[-700,80]},
        {"x":-1200,"y":120,"bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","curve":0,"color":"ffffff","pos":[-700,80]},
        {"x":1200,"y":-120,"bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","curve":0,"color":"ffffff","pos":[1200,-120]},
        {"x":1235,"y":-120,"bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","curve":0,"color":"ffffff","pos":[1200,-120]},
        {"x":1235,"y":120,"bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","curve":0,"color":"ffffff","pos":[1200,120]},
        {"x":1200,"y":120,"bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","curve":0,"color":"ffffff","pos":[1200,120]},
        {"x":-1200,"y":120,"bCoef":1.15,"cMask":["ball"],"trait":"ballArea","color":"ffffff","pos":[-700,80]},
        {"x":-1200,"y":600,"bCoef":1.15,"cMask":["ball"],"trait":"ballArea","color":"ffffff"},
        {"x":-1200,"y":-120,"bCoef":1.15,"cMask":["ball"],"trait":"ballArea","color":"ffffff","pos":[-700,-80]},
        {"x":-1200,"y":-600,"bCoef":1.15,"cMask":["ball"],"trait":"ballArea","color":"ffffff"},
        {"x":-1200,"y":600,"bCoef":1,"cMask":["ball"],"trait":"ballArea","color":"ffffff"},
        {"x":1200,"y":600,"bCoef":1,"cMask":["ball"],"trait":"ballArea","color":"ffffff"},
        {"x":1200,"y":120,"bCoef":1.15,"cMask":["ball"],"trait":"ballArea","pos":[1200,120],"color":"ffffff"},
        {"x":1200,"y":600,"bCoef":1.15,"cMask":["ball"],"trait":"ballArea","color":"ffffff"},
        {"x":1200,"y":-600,"bCoef":1.15,"cMask":["ball"],"trait":"ballArea","color":"ffffff"},
        {"x":1200,"y":-120,"bCoef":1.15,"cMask":["ball"],"trait":"ballArea","color":"ffffff","pos":[1200,-120]},
        {"x":-1200,"y":-600,"bCoef":1,"cMask":["ball"],"trait":"ballArea","curve":0,"color":"ffffff"},
        {"x":1200,"y":-600,"bCoef":1,"cMask":["ball"],"trait":"ballArea","curve":0,"color":"ffffff"},
        {"x":-1206.5,"y":120,"bCoef":1,"cMask":["ball"],"trait":"ballArea","curve":0,"vis":false,"pos":[-700,80],"color":"ffffff"},
        {"x":-1206.5,"y":600,"bCoef":1,"cMask":["ball"],"trait":"ballArea","curve":0,"vis":false,"color":"ffffff"},
        {"x":-1206.5,"y":-600,"bCoef":1,"cMask":["ball"],"trait":"ballArea","vis":false,"curve":0,"color":"ffffff"},
        {"x":-1206.5,"y":-120,"bCoef":1,"cMask":["ball"],"trait":"ballArea","vis":false,"curve":0,"pos":[-700,-80],"color":"ffffff"},
        {"x":1206.5,"y":-600,"bCoef":1,"cMask":["ball"],"trait":"ballArea","vis":false,"curve":0,"color":"ffffff"},
        {"x":1206.5,"y":-120,"bCoef":1,"cMask":["ball"],"trait":"ballArea","vis":false,"curve":0,"pos":[1200,-120],"color":"ffffff"},
        {"x":1206.5,"y":120,"bCoef":1,"cMask":["ball"],"trait":"ballArea","curve":0,"vis":false,"pos":[1200,120],"color":"ffffff"},
        {"x":1206.5,"y":600,"bCoef":1,"cMask":["ball"],"trait":"ballArea","curve":0,"vis":false,"color":"ffffff"},
        {"x":-1200,"y":-120,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"F80000"},
        {"x":-1200,"y":120,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"F80000"},
        {"x":1200,"y":-120,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"0000F8","pos":[1200,-120]},
        {"x":1200,"y":120,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"0000F8","pos":[1200,120]},
        {"x":-1200,"y":560,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"ffffff","curve":-93.241608812827},
        {"x":-740,"y":100,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"ffffff","curve":-93.241608812827},
        {"x":-1200,"y":-560,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"ffffff","curve":93.241608812827},
        {"x":-740,"y":-100,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"ffffff","curve":93.241608812827},
        {"x":1200,"y":560,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"ffffff","curve":93.241608812827},
        {"x":740,"y":100,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"ffffff","curve":93.241608812827},
        {"x":1200,"y":-560,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"ffffff","curve":-93.241608812827},
        {"x":740,"y":-100,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"ffffff","curve":-93.241608812827},
        {"x":740,"y":100,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"ffffff","curve":0},
        {"x":740,"y":-100,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"ffffff","curve":0},
        {"x":740,"y":1,"bCoef":0.1,"cMask":["wall"],"trait":"line","curve":180,"color":"ffffff"},
        {"x":740,"y":-1,"bCoef":0.1,"cMask":["wall"],"trait":"line","curve":180,"color":"ffffff"},
        {"x":740,"y":3,"bCoef":0.1,"cMask":["wall"],"trait":"line","curve":180,"color":"ffffff"},
        {"x":740,"y":-4,"bCoef":0.1,"cMask":["wall"],"trait":"line","curve":180,"color":"ffffff"},
        {"x":740,"y":4,"bCoef":0.1,"cMask":["wall"],"trait":"line","curve":180,"color":"ffffff"},
        {"x":-740,"y":1,"bCoef":0.1,"cMask":["wall"],"trait":"line","curve":180,"color":"ffffff"},
        {"x":-740,"y":-1,"bCoef":0.1,"cMask":["wall"],"trait":"line","curve":180,"color":"ffffff"},
        {"x":-740,"y":3,"bCoef":0.1,"cMask":["wall"],"trait":"line","curve":180,"color":"ffffff"},
        {"x":-740,"y":-4,"bCoef":0.1,"cMask":["wall"],"trait":"line","curve":180,"color":"ffffff"},
        {"x":-740,"y":4,"bCoef":0.1,"cMask":["wall"],"trait":"line","curve":180,"color":"ffffff"},
        {"x":-1200,"y":-120,"bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","curve":0,"color":"ffffff","pos":[-700,-80],"vis":false},
        {"x":-1235,"y":-120,"bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","curve":0,"color":"ffffff","pos":[-700,-80],"vis":false},
        {"x":-1235,"y":120,"bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","curve":0,"color":"ffffff","pos":[-700,80],"vis":false},
        {"x":-1200,"y":120,"bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","curve":0,"color":"ffffff","pos":[-700,80],"vis":false},
        {"x":1200,"y":-120,"bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","curve":0,"color":"ffffff","pos":[1200,-120],"vis":false},
        {"x":1235,"y":-120,"bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","curve":0,"color":"ffffff","pos":[1200,-120],"vis":false},
        {"x":1235,"y":120,"bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","curve":0,"color":"ffffff","pos":[1200,120],"vis":false},
        {"x":1200,"y":120,"bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","curve":0,"color":"ffffff","pos":[1200,120],"vis":false},
        {"x":-31.974697113037,"y":13.042793273926,"bCoef":1,"cMask":["wall"],"trait":"line","color":"353535"},
        {"x":-31.974697113037,"y":-4.9572067260742,"bCoef":1,"cMask":["wall"],"trait":"line","curve":70,"color":"353535"},
        {"x":-23.974697113037,"y":-8.9572067260742,"bCoef":1,"cMask":["wall"],"trait":"line","curve":70,"color":"353535"},
        {"x":-11.974697113037,"y":-8.9572067260742,"bCoef":1,"cMask":["wall"],"trait":"line","color":"353535"},
        {"x":-26.974697113037,"y":1.0427932739258,"bCoef":1,"cMask":["wall"],"trait":"line","color":"353535"},
        {"x":-14.974697113037,"y":1.0427932739258,"bCoef":1,"cMask":["wall"],"trait":"line","color":"353535"},
        {"x":-7.9746971130371,"y":13.042793273926,"bCoef":1,"cMask":["wall"],"trait":"line","color":"353535"},
        {"x":-7.9746971130371,"y":1.0427932739258,"bCoef":1,"cMask":["wall"],"trait":"line","curve":95,"color":"353535"},
        {"x":2.0253028869629,"y":-8.9572067260742,"bCoef":1,"cMask":["wall"],"trait":"line","curve":95,"color":"353535"},
        {"x":9.0253028869629,"y":-8.9572067260742,"bCoef":1,"cMask":["wall"],"trait":"line","curve":95,"color":"353535"},
        {"x":12.025302886963,"y":-4.9572067260742,"bCoef":1,"cMask":["wall"],"trait":"line","curve":95,"color":"353535"},
        {"x":12.025302886963,"y":13.042793273926,"bCoef":1,"cMask":["wall"],"trait":"line","color":"353535"},
        {"x":-7.9746971130371,"y":4.0427932739258,"bCoef":1,"cMask":["wall"],"trait":"line","color":"353535"},
        {"x":12.025302886963,"y":4.0427932739258,"bCoef":1,"cMask":["wall"],"trait":"line","color":"353535"},
        {"x":20.025302886963,"y":-8.9572067260742,"bCoef":1,"cMask":["wall"],"trait":"line","color":"353535"},
        {"x":20.025302886963,"y":13.042793273926,"bCoef":1,"cMask":["wall"],"trait":"line","color":"353535"},
        {"x":39.666748046875,"y":-8.9572067260742,"bCoef":1,"cMask":["wall"],"trait":"line","color":"353535"},
        {"x":39.666748046875,"y":13.042793273926,"bCoef":1,"cMask":["wall"],"trait":"line","color":"353535"},
        {"x":20.025302886963,"y":3.0427932739258,"bCoef":1,"cMask":["wall"],"trait":"line","color":"353535"},
        {"x":39.666748046875,"y":3.0427932739258,"bCoef":1,"cMask":["wall"],"trait":"line","color":"353535"},
        {"x":-34.974697113037,"y":10.042793273926,"bCoef":1,"cMask":["wall"],"trait":"line","color":"ffffff"},
        {"x":-34.974697113037,"y":-7.9572067260742,"bCoef":1,"cMask":["wall"],"trait":"line","curve":70,"color":"ffffff"},
        {"x":-26.974697113037,"y":-11.957206726074,"bCoef":1,"cMask":["wall"],"trait":"line","curve":70,"color":"ffffff"},
        {"x":-14.974697113037,"y":-11.957206726074,"bCoef":1,"cMask":["wall"],"trait":"line","color":"ffffff"},
        {"x":-29.974697113037,"y":-1.9572067260742,"bCoef":1,"cMask":["wall"],"trait":"line","color":"ffffff"},
        {"x":-17.974697113037,"y":-1.9572067260742,"bCoef":1,"cMask":["wall"],"trait":"line","color":"ffffff"},
        {"x":-10.974697113037,"y":10.042793273926,"bCoef":1,"cMask":["wall"],"trait":"line","color":"ffffff"},
        {"x":-10.974697113037,"y":-1.9572067260742,"bCoef":1,"cMask":["wall"],"trait":"line","curve":95,"color":"ffffff"},
        {"x":-0.97469711303711,"y":-11.957206726074,"bCoef":1,"cMask":["wall"],"trait":"line","curve":95,"color":"ffffff"},
        {"x":6.0253028869629,"y":-11.957206726074,"bCoef":1,"cMask":["wall"],"trait":"line","curve":95,"color":"ffffff"},
        {"x":9.0253028869629,"y":-7.9572067260742,"bCoef":1,"cMask":["wall"],"trait":"line","curve":95,"color":"ffffff"},
        {"x":9.0253028869629,"y":10.042793273926,"bCoef":1,"cMask":["wall"],"trait":"line","color":"ffffff"},
        {"x":-10.974697113037,"y":1.0427932739258,"bCoef":1,"cMask":["wall"],"trait":"line","color":"ffffff"},
        {"x":9.0253028869629,"y":1.0427932739258,"bCoef":1,"cMask":["wall"],"trait":"line","color":"ffffff"},
        {"x":17.025302886963,"y":-11.957206726074,"bCoef":1,"cMask":["wall"],"trait":"line","color":"ffffff"},
        {"x":17.025302886963,"y":10.042793273926,"bCoef":1,"cMask":["wall"],"trait":"line","color":"ffffff"},
        {"x":36.666748046875,"y":-11.957206726074,"bCoef":1,"cMask":["wall"],"trait":"line","color":"ffffff"},
        {"x":36.666748046875,"y":10.042793273926,"bCoef":1,"cMask":["wall"],"trait":"line","color":"ffffff"},
        {"x":17.025302886963,"y":0.042793273925781,"bCoef":1,"cMask":["wall"],"trait":"line","color":"ffffff"},
        {"x":36.666748046875,"y":0.042793273925781,"bCoef":1,"cMask":["wall"],"trait":"line","color":"ffffff"},
        {"x":-1265.1,"y":15,"bCoef":0.5,"cMask":["red","blue"],"trait":"goalPost","vis":false,"pos":[-1265.1,0]},
        {"x":-1235,"y":15,"bCoef":0.5,"cMask":["red","blue"],"trait":"goalPost","vis":false},
        {"x":-1265.1,"y":-15,"bCoef":0.5,"cMask":["red","blue"],"trait":"goalPost","vis":false,"pos":[-1265.1,0]},
        {"x":-1235,"y":-15,"bCoef":0.5,"cMask":["red","blue"],"trait":"goalPost","vis":false},
        {"x":1235,"y":-15,"bCoef":0.5,"cMask":["red","blue"],"trait":"goalPost","vis":false},
        {"x":1265.1,"y":-15,"bCoef":0.5,"cMask":["red","blue"],"trait":"goalPost","vis":false,"pos":[610.1,0]},
        {"x":1235,"y":15,"bCoef":0.5,"cMask":["red","blue"],"trait":"goalPost","vis":false},
        {"x":1265.1,"y":15,"bCoef":0.5,"cMask":["red","blue"],"trait":"goalPost","vis":false,"pos":[610.1,0]},
        {"x":0,"y":600,"bCoef":0,"cMask":["red","blue"],"cGroup":["redKO","blueKO"]},
        {"x":0,"y":630,"bCoef":0.1,"cMask":["red","blue"],"cGroup":["redKO","blueKO"]},
        {"x":0,"y":120,"bCoef":0.1,"cMask":["red","blue"],"cGroup":["redKO","blueKO"],"color":"696969","curve":180},
        {"x":0,"y":-120,"bCoef":0.1,"cMask":["red","blue"],"cGroup":["redKO","blueKO"],"color":"696969","curve":180},
        {"x":0,"y":120,"bCoef":0,"cMask":["red","blue"],"cGroup":["redKO","blueKO"],"color":"696969"},
        {"x":0,"y":-120,"bCoef":0,"cMask":["red","blue"],"cGroup":["redKO","blueKO"],"color":"696969"},
        {"x":0,"y":-600,"bCoef":0.1,"cMask":["red","blue"],"cGroup":["redKO","blueKO"],"color":"ffffff"},
        {"x":0,"y":120,"cMask":[],"color":"ffffff"},
        {"x":0,"y":600,"bCoef":0,"cMask":["red","blue"],"cGroup":["redKO","blueKO"]},
        {"x":0,"y":120,"bCoef":0,"cMask":["red","blue"],"cGroup":["redKO","blueKO"],"color":"ffffff"},
        {"x":0,"y":600,"bCoef":0.1,"cMask":["red","blue"],"cGroup":["redKO","blueKO"],"color":"ffffff"},
        {"x":0,"y":-60,"bCoef":0.1,"cMask":["wall"],"trait":"line","curve":180,"color":"ffffff"},
        {"x":0,"y":60,"bCoef":0.1,"cMask":["wall"],"trait":"line","curve":180,"color":"ffffff"},
        {"x":0,"y":-60,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"ffffff","curve":-93.241608812827},
        {"x":0,"y":120,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"ffffff","curve":-93.241608812827},
        {"x":0,"y":60,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"ffffff","curve":93.241608812827},
        {"x":0,"y":-121,"bCoef":0.1,"cMask":["wall"],"trait":"line","curve":180.5,"color":"555555"},
        {"x":0,"y":121,"bCoef":0.1,"cMask":["wall"],"trait":"line","curve":180.5,"color":"555555"},
        {"x":0,"y":-121,"bCoef":0,"cMask":["red","blue"],"cGroup":["redKO","blueKO"],"color":"FEBA01"},
        {"x":0,"y":-600,"bCoef":0.1,"cMask":["red","blue"],"cGroup":["redKO","blueKO"],"color":"ffffff"},
        {"x":0,"y":121,"bCoef":0,"cMask":["red","blue"],"cGroup":["redKO","blueKO"],"color":"ffffff"},
        {"x":0,"y":600,"bCoef":0.1,"cMask":["red","blue"],"cGroup":["redKO","blueKO"],"color":"ffffff"},
        {"x":0,"y":121,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"ffffff","curve":-93.241608812827},
        {"x":0,"y":60,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"ffffff","curve":93.241608812827},
        {"x":0,"y":-60,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"ffffff","curve":-93.241608812827},
        {"x":0,"y":-121,"bCoef":0.1,"cMask":["wall"],"trait":"line","color":"ffffff","curve":93.241608812827},
        {"x":-1206.5,"y":120,"bCoef":1,"cMask":["ball"],"trait":"ballArea","curve":0,"vis":false,"pos":[-700,80],"color":"ffffff"},
        {"x":-1206.5,"y":600,"bCoef":1,"cMask":["ball"],"trait":"ballArea","curve":0,"vis":false,"color":"ffffff"},
        {"x":-1206.5,"y":-600,"bCoef":1,"cMask":["ball"],"trait":"ballArea","vis":false,"curve":0,"color":"ffffff"},
        {"x":-1206.5,"y":-120,"bCoef":1,"cMask":["ball"],"trait":"ballArea","vis":false,"curve":0,"pos":[-700,-80],"color":"ffffff"},
        {"x":1206.5,"y":120,"bCoef":1,"cMask":["ball"],"trait":"ballArea","curve":0,"vis":false,"pos":[1200,120],"color":"ffffff"},
        {"x":1206.5,"y":600,"bCoef":1,"cMask":["ball"],"trait":"ballArea","curve":0,"vis":false,"color":"ffffff"},
        {"x":1235,"y":-630,"bCoef":0.5,"cMask":["red","blue"]},
        {"x":1235,"y":630,"bCoef":0.5,"cMask":["red","blue"]},
        {"x":-1235,"y":-630,"bCoef":0.5,"cMask":["red","blue"]},
        {"x":-1235,"y":630,"bCoef":0.5,"cMask":["red","blue"]}
    ],
    "segments": [
        {"v0":0,"v1":1,"vis":false,"color":"F8F8F8","bCoef":0.1,"cMask":["red","blue"],"cGroup":["redKO","blueKO"]},
        {"v0":2,"v1":3,"curve":0,"color":"ffffff","bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","pos":[-700,-80],"y":-120},
        {"v0":3,"v1":4,"curve":0,"color":"ffffff","bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","x":-1235},
        {"v0":4,"v1":5,"curve":0,"color":"ffffff","bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","pos":[-700,80],"y":120},
        {"v0":6,"v1":7,"curve":0,"color":"ffffff","bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","pos":[1200,-120],"y":-120},
        {"v0":7,"v1":8,"curve":0,"color":"ffffff","bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","x":1235},
        {"v0":8,"v1":9,"curve":0,"color":"ffffff","bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","pos":[1200,120],"y":120},
        {"v0":10,"v1":11,"vis":true,"color":"ffffff","bCoef":1.15,"cMask":["ball"],"trait":"ballArea","x":-550},
        {"v0":12,"v1":13,"vis":true,"color":"ffffff","bCoef":1.15,"cMask":["ball"],"trait":"ballArea","x":-550},
        {"v0":14,"v1":15,"vis":true,"color":"ffffff","bCoef":1,"cMask":["ball"],"trait":"ballArea","y":240},
        {"v0":16,"v1":17,"vis":true,"color":"ffffff","bCoef":1.15,"cMask":["ball"],"trait":"ballArea","x":550},
        {"v0":18,"v1":19,"vis":true,"color":"ffffff","bCoef":1.15,"cMask":["ball"],"trait":"ballArea","x":550},
        {"v0":20,"v1":21,"curve":0,"vis":true,"color":"ffffff","bCoef":1,"cMask":["ball"],"trait":"ballArea","y":-600},
        {"v0":22,"v1":23,"curve":0,"vis":false,"color":"ffffff","bCoef":1,"cMask":["ball"],"trait":"ballArea","x":-556.5},
        {"v0":24,"v1":25,"curve":0,"vis":false,"color":"ffffff","bCoef":1,"cMask":["ball"],"trait":"ballArea","x":-556.5},
        {"v0":26,"v1":27,"curve":0,"vis":false,"color":"ffffff","bCoef":1,"cMask":["ball"],"trait":"ballArea","x":556.5},
        {"v0":28,"v1":29,"curve":0,"vis":false,"color":"ffffff","bCoef":1,"cMask":["ball"],"trait":"ballArea","x":556.5},
        {"v0":30,"v1":31,"curve":0,"vis":true,"color":"F80000","bCoef":0.1,"cMask":["wall"],"trait":"line","x":-550},
        {"v0":32,"v1":33,"curve":0,"vis":true,"color":"0000F8","bCoef":0.1,"cMask":["wall"],"trait":"line","x":550},
        {"v0":34,"v1":35,"curve":-93.241608812827,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line"},
        {"v0":36,"v1":37,"curve":93.241608812827,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line"},
        {"v0":35,"v1":37,"curve":0,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line","x":-740},
        {"v0":38,"v1":39,"curve":93.241608812827,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line"},
        {"v0":40,"v1":41,"curve":-93.241608812827,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line"},
        {"v0":42,"v1":43,"curve":0,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line","x":740},
        {"v0":45,"v1":44,"curve":180,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line","x":740},
        {"v0":44,"v1":45,"curve":180,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line","x":740},
        {"v0":47,"v1":46,"curve":180,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line","x":740},
        {"v0":46,"v1":47,"curve":180,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line","x":740},
        {"v0":50,"v1":49,"curve":180,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line","x":-740},
        {"v0":49,"v1":50,"curve":180,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line","x":-740},
        {"v0":52,"v1":51,"curve":180,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line","x":-740},
        {"v0":51,"v1":52,"curve":180,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line","x":-740},
        {"v0":54,"v1":55,"curve":0,"vis":false,"color":"ffffff","bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","pos":[-700,-80],"y":-120},
        {"v0":55,"v1":56,"curve":0,"vis":false,"color":"ffffff","bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","x":-1235},
        {"v0":56,"v1":57,"curve":0,"vis":false,"color":"ffffff","bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","pos":[-700,80],"y":120},
        {"v0":58,"v1":59,"curve":0,"vis":false,"color":"ffffff","bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","pos":[1200,-120],"y":-120},
        {"v0":59,"v1":60,"curve":0,"vis":false,"color":"ffffff","bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","x":1235},
        {"v0":60,"v1":61,"curve":0,"vis":false,"color":"ffffff","bCoef":0.2,"cMask":["red","blue","ball"],"trait":"goalPost","pos":[1200,120],"y":120},
        {"v0":62,"v1":63,"color":"353535","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":63,"v1":64,"curve":70,"color":"353535","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":64,"v1":65,"color":"353535","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":66,"v1":67,"color":"353535","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":68,"v1":69,"color":"353535","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":69,"v1":70,"curve":95,"color":"353535","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":70,"v1":71,"color":"353535","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":71,"v1":72,"curve":95,"color":"353535","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":72,"v1":73,"color":"353535","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":74,"v1":75,"color":"353535","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":76,"v1":77,"color":"353535","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":78,"v1":79,"color":"353535","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":80,"v1":81,"color":"353535","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":82,"v1":83,"color":"ffffff","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":83,"v1":84,"curve":70,"color":"ffffff","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":84,"v1":85,"color":"ffffff","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":86,"v1":87,"color":"ffffff","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":88,"v1":89,"color":"ffffff","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":89,"v1":90,"curve":95,"color":"ffffff","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":90,"v1":91,"color":"ffffff","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":91,"v1":92,"curve":95,"color":"ffffff","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":92,"v1":93,"color":"ffffff","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":94,"v1":95,"color":"ffffff","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":96,"v1":97,"color":"ffffff","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":98,"v1":99,"color":"ffffff","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":100,"v1":101,"color":"ffffff","bCoef":1,"cMask":["wall"],"trait":"line"},
        {"v0":102,"v1":103,"curve":0,"vis":false,"color":"ffffff","bCoef":0.5,"cMask":["red","blue"],"trait":"goalPost","y":15},
        {"v0":104,"v1":105,"curve":0,"vis":false,"color":"ffffff","bCoef":0.5,"cMask":["red","blue"],"trait":"goalPost","y":-15},
        {"v0":106,"v1":107,"curve":0,"vis":false,"color":"ffffff","bCoef":0.5,"cMask":["red","blue"],"trait":"goalPost","y":-15},
        {"v0":108,"v1":109,"curve":0,"vis":false,"color":"ffffff","bCoef":0.5,"cMask":["red","blue"],"trait":"goalPost","y":15},
        {"v0":110,"v1":111,"vis":false,"color":"F8F8F8","bCoef":0.1,"cMask":["red","blue"],"cGroup":["redKO","blueKO"]},
        {"v0":112,"v1":113,"curve":180,"color":"696969","bCoef":0.1,"cMask":["red","blue"],"cGroup":["blueKO"],"curveF":0.0049891420830909},
        {"v0":115,"v1":114,"curve":180,"color":"696969","bCoef":0.1,"cMask":["red","blue"],"cGroup":["redKO"],"curveF":6.1232339957368e-17},
        {"v0":122,"v1":121,"curve":180,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line","x":0},
        {"v0":121,"v1":122,"curve":180,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line","x":0},
        {"v0":127,"v1":126,"curve":180.5,"vis":true,"color":"555555","bCoef":0.1,"cMask":["wall"],"trait":"line","x":0},
        {"v0":126,"v1":127,"curve":180.5,"vis":true,"color":"555555","bCoef":0.1,"cMask":["wall"],"trait":"line","x":0},
        {"v0":129,"v1":128,"color":"ffffff","bCoef":0.1,"cMask":["red","blue"],"cGroup":["redKO","blueKO"]},
        {"v0":130,"v1":131,"color":"ffffff","bCoef":0.1,"cMask":["red","blue"],"cGroup":["redKO","blueKO"]},
        {"v0":132,"v1":133,"curve":0,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line","x":-740},
        {"v0":134,"v1":135,"curve":0,"vis":true,"color":"ffffff","bCoef":0.1,"cMask":["wall"],"trait":"line","x":-740},
        {"v0":136,"v1":137,"curve":0,"vis":false,"color":"ffffff","bCoef":1,"cMask":["ball"],"trait":"ballArea","x":-556.5},
        {"v0":138,"v1":139,"curve":0,"vis":false,"color":"ffffff","bCoef":1,"cMask":["ball"],"trait":"ballArea","x":-556.5},
        {"v0":140,"v1":141,"curve":0,"vis":false,"color":"ffffff","bCoef":1,"cMask":["ball"],"trait":"ballArea","x":556.5},
        {"v0":142,"v1":143,"curve":0,"vis":false,"color":"ffffff","bCoef":0.5,"cMask":["red","blue"],"x":1235},
        {"v0":144,"v1":145,"curve":0,"vis":false,"color":"ffffff","bCoef":0.5,"cMask":["red","blue"],"x":-1235}
    ],
    "planes": [
        {"normal":[0,1],"dist":-630,"bCoef":0.1},
        {"normal":[-1,0],"dist":-1265.1,"bCoef":0.1},
        {"normal":[0,-1],"dist":-600,"cMask":["ball"]},
        {"normal":[0,-1],"dist":-630,"bCoef":0.1},
        {"normal":[1,0],"dist":-1265.1,"bCoef":0.1},
        {"normal":[0,1],"dist":-600,"cMask":["ball"]}
    ],
    "goals": [
        {"p0":[-1207.5,-120],"p1":[-1207.5,120],"team":"red","color":"ffffff"},
        {"p0":[1207.5,120],"p1":[1207.5,-120],"team":"blue","color":"ffffff"}
    ],
    "discs": [
        {"radius":0.01,"invMass":0,"pos":[-1265.1,0],"color":"000000","bCoef":470,"vis":true,"x":-1265.1},
        {"radius":0.1,"invMass":0,"pos":[1265.1,0],"color":"000000","bCoef":470},
        {"radius":6,"invMass":0,"pos":[-1200,120],"color":"ffffff","trait":"goalPost","y":85},
        {"radius":6,"invMass":0,"pos":[-1200,-120],"color":"ffffff","trait":"goalPost","y":-110,"x":-560},
        {"radius":6,"invMass":0,"pos":[1200,120],"color":"ffffff","trait":"goalPost","y":85},
        {"radius":6,"invMass":0,"pos":[1200,-120],"color":"ffffff","trait":"goalPost","y":-110,"vis":true}
    ],
    "playerPhysics": {"bCoef":0.1,"acceleration":0.11,"kickingAcceleration":0.083,"kickStrength":5.2},
    "ballPhysics": {"radius":6.25,"bCoef":0.4,"invMass":1.5,"color":"FEBA01"},
    "spawnDistance":320,
    "traits": {}
};

let room = null;
let db = new Database();
let teamManager = new TeamManager();
let ballPhysics = new BallPhysics();
let botSystem = null;
let commands = null;

let gameStarted = false;
let matchInProgress = false;
let currentMatch = null;
let touchHistory = [];
let placar = { red: 0, blue: 0 };
let fila = [];

HaxballJS.createRoom({
    roomName: CONFIG.roomName,
    maxPlayers: CONFIG.maxPlayers,
    public: CONFIG.public,
    password: CONFIG.password,
    token: CONFIG.token,
    geo: CONFIG.geo
}).then(roomInstance => {
    room = roomInstance;
    botSystem = new BotSystem(room, teamManager);
    commands = new Commands(room, teamManager, db, ballPhysics, botSystem);
    
    room.setCustomStadium(JSON.stringify(MAPA));
    room.setScoreLimit(5);
    room.setTimeLimit(0);
    room.setTeamsLock(true);
    
    console.log('✅ Realistic HaxBR | Brasileirão iniciado!');
    console.log(`🌍 Link: https://www.haxball.com/play?c=${roomInstance.roomCode}`);
    
    setupRoomEvents();
    updateAdmins();
    
    console.log('📊 ' + Object.keys(db.data.players).length + ' jogadores cadastrados!');
    console.log('💡 Digite !help para ver os comandos!');
}).catch(err => {
    console.error('❌ Erro ao criar sala:', err);
});

function setupRoomEvents() {
    room.onPlayerJoin = function(player) {
        console.log('✅ ' + player.name + ' entrou');
        updateAdmins();
        if (!db.getPlayer(player.id)) {
            db.updatePlayer(player.id, { name: player.name });
        }
        teamManager.addPlayer(player);
        room.sendAnnouncement('👋 Bem-vindo ' + player.name + '! Digite !help', player.id, 0x00BFFF);
        setTimeout(function() { autoBalance(); }, 1000);
    };

    room.onPlayerLeave = function(player) {
        console.log('❌ ' + player.name + ' saiu');
        removeFromQueue(player);
        teamManager.removePlayer(player.id);
        updateTeams();
        updateAdmins();
        setTimeout(function() { autoBalance(); }, 1000);
    };

    room.onPlayerBallKick = function(player) {
        touchHistory.push(player.id);
        if (touchHistory.length > 5) touchHistory.shift();
    };

    room.onPlayerActivity = function(player) {};

    room.onTeamGoal = function(team) {
        handleGoal(team);
    };

    room.onPlayerChat = function(player, message) {
        return commands.handleCommand(player, message);
    };
}

function handleGoal(team) {
    if (touchHistory.length == 0) return;
    let players = room.getPlayerList();
    let scorerId = touchHistory[touchHistory.length - 1];
    let scorer = players.find(function(p) { return p.id == scorerId; });
    if (!scorer) return;

    let playerData = db.getPlayer(scorer.id);
    db.updatePlayer(scorer.id, { goals: (playerData.goals || 0) + 1 });
    room.sendAnnouncement('⚽ GOL DE ' + scorer.name + '!', null, 0xFFD700);

    if (team === 1) placar.red++;
    else if (team === 2) placar.blue++;

    if (placar.red >= 5 || placar.blue >= 5) {
        setTimeout(function() { endMatch(); }, 1000);
    }
    touchHistory = [];
}

function endMatch() {
    let players = room.getPlayerList();
    let winners = placar.red > placar.blue ? teamManager.teams.red.players : teamManager.teams.blue.players;
    let losers = placar.red < placar.blue ? teamManager.teams.red.players : teamManager.teams.blue.players;

    winners.forEach(function(p) {
        let data = db.getPlayer(p.id);
        db.updatePlayer(p.id, { wins: (data.wins || 0) + 1, matches: (data.matches || 0) + 1 });
    });
    losers.forEach(function(p) {
        let data = db.getPlayer(p.id);
        db.updatePlayer(p.id, { matches: (data.matches || 0) + 1 });
    });

    let winnerNames = winners.map(function(p) { return p.name; }).join(', ');
    room.sendAnnouncement('🏆 ' + winnerNames + ' venceram!', null, 0xFFD700);

    placar.red = 0;
    placar.blue = 0;
    teamManager.clearTeams();
    setTimeout(function() { autoBalance(); }, 3000);
}

function autoBalance() {
    let players = room.getPlayerList();
    if (players.length < 2) {
        teamManager.clearTeams();
        updateTeams();
        return;
    }
    
    if (players.length >= 8) {
        botSystem.selectCaptains();
    } else {
        botSystem.formRandomTeams();
    }
    updateTeams();
}

function updateTeams() {
    let players = room.getPlayerList();
    players.forEach(function(p) {
        let team = teamManager.getPlayerTeam(p.id);
        room.setTeam(p.id, team || 0);
    });
}

function updateAdmins() {
    let players = room.getPlayerList();
    if (!players || players.length == 0) return;
    if (players.find(function(p) { return p.admin; })) return;
    room.setPlayerAdmin(players[0].id, true);
}

function addToQueue(player) {
    if (fila.includes(player.id)) return false;
    fila.push(player.id);
    return true;
}

function removeFromQueue(player) {
    fila = fila.filter(function(id) { return id !== player.id; });
}

function getQueue() {
    return fila;
}

function forceBalance() {
    teamManager.clearTeams();
    autoBalance();
}

setInterval(function() {}, 15000);

