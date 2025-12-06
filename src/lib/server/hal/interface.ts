export interface IHardwareProvider {
    // Relays (RO)
    setHeater(pwmLevel: number): Promise<void>; // 0.0 to 1.0
    setFan(speed: number): Promise<void>; // 0.0 to 1.0 (0-10V)
    setLight(color: { r: number, g: number, b: number, w: number }): Promise<void>;

    // Pumps & Motors
    setWaterPump(on: boolean): Promise<void>;
    setScentPump(index: number, on: boolean): Promise<void>;
    setWacheln(speed: number): Promise<void>;

    // Reads
    getTemps(): Promise<{ bank: number, ceiling: number, heater: number }>;
    getDoorStatus(): Promise<boolean>;
    getRadarStatus(): Promise<boolean>;
    getSTBStatus(): Promise<boolean>;
}
