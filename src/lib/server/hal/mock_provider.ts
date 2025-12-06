import type { IHardwareProvider } from './interface';

export class MockHardwareProvider implements IHardwareProvider {
    private temps = { bank: 20.0, ceiling: 22.0, heater: 20.0 };
    private heaterPower = 0.0;
    private fanSpeed = 0.0;

    constructor() {
        console.log("[HAL] Mock Hardware Initialized (SvelteKit)");
        // Start simulation loop (unref to not block process exit if needed, though mostly relevant for scripts)
        setInterval(() => this.simulatePhysics(), 1000).unref();
    }

    private simulatePhysics() {
        if (this.heaterPower > 0) {
            this.temps.heater += this.heaterPower * 5.0;
            this.temps.ceiling += this.heaterPower * 0.5;
            this.temps.bank += this.heaterPower * 0.2;
        } else {
            this.temps.heater -= (this.temps.heater - 20) * 0.1;
            this.temps.ceiling -= (this.temps.ceiling - 20) * 0.05;
            this.temps.bank -= (this.temps.bank - 20) * 0.02;
        }
    }

    async setHeater(pwmLevel: number) { this.heaterPower = pwmLevel; }
    async setFan(speed: number) { this.fanSpeed = speed; }
    async setLight(c: any) { /* no-op */ }
    async setWaterPump(on: boolean) { if (on) console.log("[Mock] Water"); }
    async setScentPump(i: number, on: boolean) { if (on) console.log(`[Mock] Scent ${i}`); }
    async setWacheln(s: number) { if (s > 0) console.log(`[Mock] Wacheln ${s}`); }

    async getTemps() { return { ...this.temps }; }
    async getDoorStatus() { return true; }
    async getRadarStatus() { return Math.random() > 0.95; }
    async getSTBStatus() { return true; }
}
