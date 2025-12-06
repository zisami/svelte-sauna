import { HardwareFactory } from '../hal/factory';
import { SaunaStateMachine } from './state_machine';

let instance: SaunaStateMachine | null = null;

export class StateMachineFactory {
    static getInstance(): SaunaStateMachine {
        if (instance) return instance;

        const hardware = HardwareFactory.getProvider();
        instance = new SaunaStateMachine(hardware);
        return instance;
    }
}
