import type { IHardwareProvider } from '../hal/interface';

export enum SaunaState {
    OFF = "OFF",
    PREHEAT = "PREHEAT",
    READY = "READY",
    SESSION = "SESSION",
    ERROR = "ERROR"
}

export class SaunaStateMachine {
    currentState: SaunaState = SaunaState.OFF;
    targetTemp: number = 90.0;

    constructor(private hardware: IHardwareProvider) {
        console.log("[State Machine] Initialized");
        // Start the control loop
        setInterval(() => this.tick(), 1000).unref();
    }

    async tick() {
        const temps = await this.hardware.getTemps();
        const stb = await this.hardware.getSTBStatus();

        // 1. Safety
        if (!stb) {
            if (this.currentState !== SaunaState.ERROR) {
                console.error("[SM] CRITICAL: STB TRIPPED");
                this.currentState = SaunaState.ERROR;
                await this.hardware.setHeater(0);
            }
            return;
        }

        // 2. State Logic
        switch (this.currentState) {
            case SaunaState.OFF:
                // Ensure everything is off
                break;

            case SaunaState.PREHEAT:
                if (temps.heater < this.targetTemp) {
                    await this.hardware.setHeater(1.0);
                } else {
                    console.log("[SM] Target Reached -> READY");
                    this.currentState = SaunaState.READY;
                }
                break;

            case SaunaState.READY:
                // Simple Hysteresis
                if (temps.heater < (this.targetTemp - 2)) {
                    await this.hardware.setHeater(1.0);
                } else if (temps.heater > this.targetTemp) {
                    await this.hardware.setHeater(0);
                }
                break;
        }
    }

    // Public Actions
    start() {
        if (this.currentState === SaunaState.OFF) {
            this.currentState = SaunaState.PREHEAT;
            console.log("[SM] Starting Preheat...");
        }
    }

    stop() {
        this.currentState = SaunaState.OFF;
        this.hardware.setHeater(0);
        console.log("[SM] Stopped.");
    }

    getStatus() {
        return {
            state: this.currentState,
            targetTemp: this.targetTemp
        };
    }
}
