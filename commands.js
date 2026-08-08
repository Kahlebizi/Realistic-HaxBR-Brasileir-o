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

module.exports = {
    setupCommands
};