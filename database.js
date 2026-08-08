const fs = require('fs');
const path = require('path');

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

module.exports = Database;
