// Takes no client members; the parameter is kept so every action factory has the same call shape.
export function chainActions(_client?: unknown) {
  return {
    /**
     * @deprecated This method is deprecated and will be removed in a future release.
     * The consensus contract is now resolved from the static chain definition.
     */
    initializeConsensusSmartContract: async (_forceReset: boolean = false): Promise<void> => {
      console.warn(
        "[genlayer-js] initializeConsensusSmartContract() is deprecated and will be removed in a future release. " +
          "The consensus contract is now resolved from the static chain definition.",
      );
    },
  };
}
