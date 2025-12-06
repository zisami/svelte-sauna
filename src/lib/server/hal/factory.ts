import type { IHardwareProvider } from './interface';
import { MockHardwareProvider } from './mock_provider';

let instance: IHardwareProvider | null = null;

export class HardwareFactory {
    static getProvider(): IHardwareProvider {
        if (instance) return instance;

        // Logic to choose provider based on ENV
        console.log("[HardwareFactory] Creating new Provider Instance");
        instance = new MockHardwareProvider();
        return instance;
    }
}
