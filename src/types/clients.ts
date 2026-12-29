import {Transport, Client, PublicActions, WalletActions, TransactionReceipt, EIP1474Methods} from "viem";
import {
  GenLayerTransaction,
  TransactionHash,
  TransactionStatus,
  TransactionReceiptWaitUntil,
  TransactionHashVariant,
  DebugTraceResult,
  TransactionFeeOptions,
  TransactionFeeEstimate,
  FeeEstimateOptions,
  SimulationFeeEstimateOptions,
  WriteFeeEstimateOptions,
  FeePolicyQuote,
  BigNumberish,
  FeesDistributionInput,
  SimulateWriteContractResult,
  ConsensusRoundData,
  ConsensusLastRoundData,
  TransactionProtocolLifecycle,
  TransactionProtocolLifecycleArgs,
} from "./transactions";
import {GenLayerChain} from "./chains";
import {Address, Account} from "./accounts";
import {CalldataEncodable} from "./calldata";
import {ContractSchema, DeveloperNft} from "./contracts";
import {Network} from "./network";
import {SnapSource} from "@/types/snapSource";
import {MetaMaskClientResult} from "@/types/metamaskClientResult";
import {StakingActions} from "./staking";
import {VestingActions} from "./vesting";

/**
 * RPC schema for the GenLayer-specific methods, in viem's schema form so that
 * `client.request` is typed by viem itself instead of by a hand-written overload.
 * Results stay `unknown`: callers narrow them, as before.
 */
export type GenLayerOnlyRpcSchema = [
  {Method: "sim_fundAccount"; Parameters: [address: Address, amount: number]; ReturnType: unknown},
  {Method: "gen_getStudioTransactionByHash"; Parameters: [hash: TransactionHash, full?: boolean]; ReturnType: unknown},
  {Method: "gen_getTransactionStatus"; Parameters: [request: {txId: TransactionHash}]; ReturnType: unknown},
  {Method: "gen_getContractSchema"; Parameters: [address: Address] | [{address: Address}] | [{code: string}]; ReturnType: unknown},
  {Method: "gen_getContractSchemaForCode"; Parameters: [contractCode: string]; ReturnType: unknown},
  {Method: "gen_getContractCode"; Parameters: [address: Address] | [{address: Address}]; ReturnType: unknown},
  {Method: "gen_getTransactionLifecycle"; Parameters: [{txId: TransactionHash; timestamp?: number}]; ReturnType: unknown},
  {Method: "gen_estimateLatestAppealCharge"; Parameters: [{txId: TransactionHash}]; ReturnType: unknown},
  {Method: "sim_getTransactionsForAddress"; Parameters: [address: Address, filter?: "all" | "from" | "to"]; ReturnType: unknown},
  {Method: "gen_call"; Parameters: [requestParams: any]; ReturnType: unknown},
  {Method: "sim_call"; Parameters: [requestParams: any]; ReturnType: unknown},
  {Method: "sim_estimateTransactionFees"; Parameters: [requestParams: any]; ReturnType: unknown},
  {Method: "sim_cancelTransaction"; Parameters: [hash: TransactionHash, signature?: string, adminKey?: string]; ReturnType: unknown},
  {Method: "sim_getFeeConfig"; Parameters: []; ReturnType: unknown},
];

/**
 * Ethereum methods that viem already types, with the looser parameters GenLayer has always
 * accepted (a plain string block or signed payload). `ReturnType: never` is deliberate: viem
 * picks a method's result by taking the union of every schema entry with that name, so these
 * entries widen the accepted parameters without erasing viem's inferred return type.
 */
export type GenLayerEthParameterOverloads = [
  {Method: "eth_getTransactionByHash"; Parameters: [hash: TransactionHash]; ReturnType: never},
  {Method: "eth_call"; Parameters: [requestParams: any, blockNumberOrHash: string]; ReturnType: never},
  {Method: "eth_sendRawTransaction"; Parameters: [signedTransaction: string]; ReturnType: never},
  {Method: "eth_getTransactionCount"; Parameters: [address: Address, block: string]; ReturnType: never},
  {Method: "eth_estimateGas"; Parameters: [transactionParams: any]; ReturnType: never},
];

/** The RPC calls GenLayer sends, as `{method, params}` request objects. */
export type GenLayerMethod = [...GenLayerOnlyRpcSchema, ...GenLayerEthParameterOverloads][number] extends infer S
  ? S extends {Method: infer M; Parameters: infer P}
    ? {method: M; params: P}
    : never
  : never;

/** Every RPC method the client can send: viem's full default schema plus GenLayer's. */
export type GenLayerClientRpcSchema = [...EIP1474Methods, ...GenLayerOnlyRpcSchema, ...GenLayerEthParameterOverloads];

/*
  Take all the properties from Client<Transport, TGenLayerChain>
  Remove getTransaction and readContract because they are redefined with custom implementations.
  Keep transport as it's needed for viem contract interactions (e.g., staking).
*/
export type GenLayerClient<TGenLayerChain extends GenLayerChain> = Omit<
  Client<Transport, TGenLayerChain, Account | undefined, GenLayerClientRpcSchema>,
  "getTransaction" | "readContract" | "request"
> &
  Omit<WalletActions<TGenLayerChain>, "deployContract" | "writeContract"> &
  Omit<
    PublicActions<Transport, TGenLayerChain>,
    "readContract" | "getTransaction" | "waitForTransactionReceipt"
  > & {
    request: Client<Transport, TGenLayerChain, Account | undefined, GenLayerClientRpcSchema>["request"];
    readContract: <RawReturn extends boolean | undefined>(args: {
      account?: Account;
      address: Address;
      functionName: string;
      args?: CalldataEncodable[];
      kwargs?: Map<string, CalldataEncodable> | {[key: string]: CalldataEncodable};
      rawReturn?: RawReturn;
      jsonSafeReturn?: boolean;
      transactionHashVariant?: TransactionHashVariant;
    }) => Promise<RawReturn extends true ? `0x${string}` : CalldataEncodable>;
    writeContract: (args: {
      account?: Account;
      address: Address;
      functionName: string;
      args?: CalldataEncodable[];
      kwargs?: Map<string, CalldataEncodable> | {[key: string]: CalldataEncodable};
      value?: bigint;
      leaderOnly?: boolean;
      consensusMaxRotations?: number;
      validUntil?: BigNumberish;
      fees?: TransactionFeeOptions;
    }) => Promise<any>;
    simulateWriteContract: <
      RawReturn extends boolean | undefined = undefined,
      IncludeReceipt extends boolean | undefined = undefined,
    >(args: {
      account?: Account;
      address: Address;
      functionName: string;
      args?: CalldataEncodable[];
      kwargs?: Map<string, CalldataEncodable> | { [key: string]: CalldataEncodable };
      rawReturn?: RawReturn;
      includeReceipt?: IncludeReceipt;
      value?: BigNumberish;
      leaderOnly?: boolean;
      fees?: TransactionFeeOptions;
      transactionHashVariant?: TransactionHashVariant;
    }) => Promise<IncludeReceipt extends true
      ? SimulateWriteContractResult<RawReturn>
      : RawReturn extends true ? `0x${string}` : CalldataEncodable>;
    deployContract: (args: {
      account?: Account;
      code: string | Uint8Array;
      args?: CalldataEncodable[];
      kwargs?: Map<string, CalldataEncodable> | {[key: string]: CalldataEncodable};
      leaderOnly?: boolean;
      consensusMaxRotations?: number;
      validUntil?: BigNumberish;
      fees?: TransactionFeeOptions;
    }) => Promise<`0x${string}`>;
    getTransaction: (args: {hash: TransactionHash}) => Promise<GenLayerTransaction>;
    advanced: {
      /** Protocol lifecycle read with projection and resolution action details. */
      getTransactionLifecycle: (args: TransactionProtocolLifecycleArgs) => Promise<TransactionProtocolLifecycle>;
    };
    /** Requires gen_getStudioTransactionByHash. Omitting full uses the server default. Studio status and lifecycle are normalized like getTransaction. */
    getStudioTransactionByHash: (args: {hash: TransactionHash; full?: boolean}) => Promise<GenLayerTransaction>;
    /** Returns the SDK status mapped from the canonical statusCode (Studio ACTIVATED becomes PENDING). On Studio, requires Studio ≥ v0.123 (object-form `gen_getTransactionStatus`). */
    getTransactionStatus: (args: {hash: TransactionHash}) => Promise<TransactionStatus>;
    getCurrentNonce: (args: {address: Address}) => Promise<number>;
    transfer: (args: {to: Address; value: bigint}) => Promise<TransactionReceipt>;
    estimateTransactionGas: (transactionParams: {
      from?: Address;
      to: Address;
      data?: `0x${string}`;
      value?: bigint;
    }) => Promise<bigint>;
    waitForTransactionReceipt: (args: {
      hash: TransactionHash;
      /** @deprecated Use waitUntil: "decided" or waitUntil: "finalized" instead. */
      status?: TransactionStatus;
      waitUntil?: TransactionReceiptWaitUntil;
      interval?: number;
      retries?: number;
      fullTransaction?: boolean;
    }) => Promise<GenLayerTransaction>;
    waitForDecision: (args: {
      hash: TransactionHash;
      interval?: number;
      retries?: number;
      fullTransaction?: boolean;
    }) => Promise<GenLayerTransaction>;
    waitForFinalization: (args: {
      hash: TransactionHash;
      interval?: number;
      retries?: number;
      fullTransaction?: boolean;
    }) => Promise<GenLayerTransaction>;
    getContractSchema: (address: Address) => Promise<ContractSchema>;
    getContractSchemaForCode: (contractCode: string | Uint8Array) => Promise<ContractSchema>;
    getContractPendingQueue: (address: Address) => Promise<bigint>;
    getContractCode: (address: Address) => Promise<string>;
    /** @deprecated This method is deprecated. The consensus contract is now resolved from the static chain definition. */
    initializeConsensusSmartContract: (forceReset?: boolean) => Promise<void>;
    connect: (network?: Network, snapSource?: SnapSource) => Promise<void>;
    metamaskClient: (snapSource?: SnapSource) => Promise<MetaMaskClientResult>;
    getTriggeredTransactionIds: (args: {hash: TransactionHash}) => Promise<TransactionHash[]>;
    debugTraceTransaction: (args: {hash: TransactionHash; round?: number}) => Promise<DebugTraceResult>;
    getTransactionQueuePosition: (args: {hash: TransactionHash}) => Promise<number>;
    cancelTransaction: (args: {hash: TransactionHash}) => Promise<{transaction_hash: string; status: string}>;
    getRoundNumber: (args: {txId: `0x${string}`}) => Promise<bigint>;
    getRoundData: (args: {txId: `0x${string}`; round: bigint}) => Promise<ConsensusRoundData>;
    getLastRoundData: (args: {txId: `0x${string}`}) => Promise<ConsensusLastRoundData>;
    canAppeal: (args: {txId: `0x${string}`}) => Promise<boolean>;
    getDeveloperNft: (args: {developer: Address}) => Promise<DeveloperNft | null>;
    getClaimableRewardsFromFees: (args: {nftId: BigNumberish}) => Promise<bigint>;
    getClaimableRewardsFromInflation: (args: {
      nftId: BigNumberish;
      numberOfEpochsToClaim: BigNumberish;
    }) => Promise<bigint>;
    claimNftRewards: (args: {
      account?: Account;
      nftId: BigNumberish;
    }) => Promise<`0x${string}`>;
    claimNftEpochs: (args: {
      account?: Account;
      nftId: BigNumberish;
      numberOfEpochsToClaim: BigNumberish;
    }) => Promise<`0x${string}`>;
    appealTransaction: (args: {
      account?: Account;
      txId: `0x${string}`;
      value?: bigint;
    }) => Promise<any>;
    topUpFees: (args: {
      account?: Account;
      txId: `0x${string}`;
      distribution: FeesDistributionInput;
      value: bigint;
    }) => Promise<`0x${string}`>;
    topUpAndSubmitAppeal: (args: {
      account?: Account;
      txId: `0x${string}`;
      distribution: FeesDistributionInput;
      value?: bigint;
    }) => Promise<`0x${string}`>;
    finalizeTransaction: (args: {
      account?: Account;
      txId: `0x${string}`;
    }) => Promise<`0x${string}`>;
    finalizeIdlenessTxs: (args: {
      account?: Account;
      txIds: readonly `0x${string}`[];
    }) => Promise<`0x${string}`>;
    resolveTransactions: (args: {
      account?: Account;
      txIds: readonly `0x${string}`[];
    }) => Promise<`0x${string}`>;
    finalizeDecisions: (args: {
      account?: Account;
      txIds: readonly `0x${string}`[];
    }) => Promise<`0x${string}`>;
    getAppealCharge: (args: {txId: `0x${string}`}) => Promise<bigint>;
    /** @deprecated Use getAppealCharge. This alias returns bond plus appeal funding. */
    getMinAppealBond: (args: {txId: `0x${string}`}) => Promise<bigint>;
    getCurrentFeePolicy: () => Promise<FeePolicyQuote>;
    estimateFeesDistribution: (args?: FeeEstimateOptions) => Promise<TransactionFeeEstimate["distribution"]>;
    estimateTransactionFees: (args?: FeeEstimateOptions) => Promise<TransactionFeeEstimate>;
    estimateTransactionFeesFromSimulation: (args: SimulationFeeEstimateOptions) => Promise<TransactionFeeEstimate>;
    estimateTransactionFeesForWrite: (args: WriteFeeEstimateOptions) => Promise<TransactionFeeEstimate>;
  } & StakingActions & VestingActions;
