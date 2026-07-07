let resolveReady: () => void;

export const appReady = new Promise<void>((resolve) => {
	resolveReady = resolve;
});

export function markAppReady() {
	resolveReady();
}
