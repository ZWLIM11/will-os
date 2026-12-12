type LanguageApi = {
  availability: () => Promise<string>;
  create: (options: { signal: AbortSignal }) => Promise<{
    prompt: (s: string, options: { signal: AbortSignal }) => Promise<string>;
    destroy: () => void;
  }>;
};
export async function askLocal(
  text: string,
  signal: AbortSignal,
  api = (globalThis as { LanguageModel?: LanguageApi }).LanguageModel,
) {
  if (!api || (await api.availability()) !== "available")
    throw Error("No installed model");
  const controls = {
    signal: AbortSignal.any([signal, AbortSignal.timeout(60000)]),
  };
  controls.signal.throwIfAborted();
  const session = await api.create(controls);
  try {
    return await session.prompt(text, controls);
  } finally {
    session.destroy();
  }
}
