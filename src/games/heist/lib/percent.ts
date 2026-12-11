/** Share of the vault in whole percent. Rounded down, so 100% really is everything. */
export const percentOf = (total: number, vault: number) =>
  Math.floor((total / vault) * 100);
