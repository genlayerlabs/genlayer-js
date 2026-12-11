export type {Account, Address} from "viem";

/**
 * A funding amount in wei. Prefer `bigint`: a `number` cannot represent most
 * amounts above `Number.MAX_SAFE_INTEGER` (about 0.009 GEN) exactly.
 * Strings may be decimal or 0x-prefixed hex.
 */
export type FundAmount = bigint | number | string;
