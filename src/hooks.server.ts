import { StateMachineFactory } from '$lib/server/logic/factory';

// Initialize Systems on startup
console.log("[Hooks] Server Starting...");
StateMachineFactory.getInstance();

export const handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	return response;
};
