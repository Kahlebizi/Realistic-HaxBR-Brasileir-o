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

module.exports = BallPhysics;