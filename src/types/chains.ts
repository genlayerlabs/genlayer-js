import {Chain} from "viem";
import {Address} from "./accounts";

export type GenLayerChain = Chain & {
  isStudio: boolean;
  /**
   * EVM RPC that receives `eth_sendRawTransaction` only when the default RPC
   * answers that it does not implement that method. No other method and no
   * other failure is ever sent here.
   */
  broadcastFallbackRpcUrl?: string;
  consensusMainContract: {
    address: Address;
    abi: readonly unknown[];
    bytecode: string;
  } | null;
  consensusDataContract: {
    address: Address;
    abi: readonly unknown[];
    bytecode: string;
  } | null;
  stakingContract: {
    address: Address;
    abi: readonly unknown[];
  } | null;
  feeManagerContract: {
    address: Address;
    abi: readonly unknown[];
  } | null;
  roundsStorageContract: {
    address: Address;
    abi: readonly unknown[];
  } | null;
  appealsContract: {
    address: Address;
    abi: readonly unknown[];
  } | null;
  defaultNumberOfInitialValidators: number;
  defaultConsensusMaxRotations: number;
};
