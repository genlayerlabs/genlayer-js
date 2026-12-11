import {
  Account,
  createClient as createViemClient,
  createPublicClient as createPublicViemClient,
  publicActions,
  custom,
  Address,
  walletActions,
  Transport,
  PublicClient,
  Chain,
} from "viem";
import {accountActions} from "../accounts/actions";
import {contractActions} from "../contracts/actions";
import {receiptActions, transactionActions} from "../transactions/actions";
import {walletActions as genlayerWalletActions} from "../wallet/actions";
import {stakingActions} from "../staking/actions";
import {vestingActions} from "../vesting/actions";
import {GenLayerClient, GenLayerChain} from "@/types";
import {chainActions} from "@/chains/actions";
import {localnet} from "@/chains";

// Define the configuration interface for the client
interface ClientConfig {
  chain?: {
    id: number;
    name: string;
    rpcUrls: {default: {http: readonly string[]}};
    nativeCurrency: {name: string; symbol: string; decimals: number};
    blockExplorers?: {default: {name: string; url: string}};
  };
  endpoint?: string; // Custom RPC endpoint
  account?: Account | Address;
  provider?: EthereumProvider; // Custom provider for wallet framework integration
}

// Methods that require the wallet provider (signing/account access).
// All other methods (reads, queries) go directly to the GenLayer RPC.
const PROVIDER_METHODS = new Set([
  "eth_accounts",
  "eth_requestAccounts",
  "eth_sendTransaction",
  "eth_signTransaction",
  "personal_sign",
  "eth_signTypedData_v4",
]);

const assertChainMatch = async (
  provider: EthereumProvider | {request: (args: {method: string; params?: any[]}) => Promise<any>},
  chainConfig: GenLayerChain,
) => {
  // Studio chains manage wallet switching externally (useChainEnforcer).
  // The SDK chain ID (e.g., localnet=61127) may differ from the per-instance
  // chain ID MetaMask is on (e.g., 61997/61998/61999). Skip validation for Studio.
  if (chainConfig.isStudio) return;

  const expectedChainIdHex = `0x${chainConfig.id.toString(16)}`;
  try {
    const currentChainId = await provider.request({method: "eth_chainId"});
    if (currentChainId !== expectedChainIdHex) {
      const currentId = parseInt(currentChainId as string, 16);
      throw new Error(
        `Wallet is on chain ${currentId} but client is configured for chain ${chainConfig.id} (${chainConfig.name}). ` +
        `Call client.connect("${chainConfig.name}") or switch your wallet to the correct network before sending transactions.`,
      );
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("Wallet is on chain")) throw err;
  }
};

// Public chain RPCs rate-limit bursts with HTTP 429. Reads are retried with
// backoff; writes never are, so a transaction cannot be broadcast twice (#110).
const RATE_LIMIT_RETRIES = 3;
const RETRYABLE_READS = /^(eth_call|eth_get\w+|eth_chainId|eth_blockNumber|eth_gasPrice|eth_estimateGas|net_version)$/;

// A chain whose default RPC is a plain EVM RPC names its GenLayer node under
// `rpcUrls.genlayerNode`; gen_* methods go there, everything else (eth_* reads,
// eth_sendRawTransaction) stays on the default RPC.
const resolveRpcUrl = (chainConfig: GenLayerChain, method: string): string =>
  (method.startsWith("gen_") && chainConfig.rpcUrls.genlayerNode?.http[0]) || chainConfig.rpcUrls.default.http[0];

const getCustomTransportConfig = (config: ClientConfig, chainConfig: GenLayerChain) => {
  const isAddress = typeof config.account !== "object";

  return {
    async request({method, params = []}: {method: string; params: any[]}) {
      if (PROVIDER_METHODS.has(method) && isAddress) {
        const provider = config.provider || (typeof window !== "undefined" ? window.ethereum : undefined);
        if (provider) {
          try {
            if (method === "eth_sendTransaction" || method === "eth_signTransaction") {
              await assertChainMatch(provider, chainConfig);
            }
            return await provider.request({method, params});
          } catch (err) {
            console.warn(`Error using provider for method ${method}:`, err);
            throw err;
          }
        }
      }

      try {
        let response: Response;
        for (let attempt = 0; ; attempt++) {
          response = await fetch(resolveRpcUrl(chainConfig, method), {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              jsonrpc: "2.0",
              id: Date.now(),
              method,
              params,
            }),
          });
          if (response.status !== 429 || attempt >= RATE_LIMIT_RETRIES || !RETRYABLE_READS.test(method)) break;
          const retryAfter = Number(response.headers.get("retry-after"));
          await new Promise(resolve =>
            setTimeout(resolve, retryAfter > 0 ? Math.min(retryAfter * 1000, 10_000) : 1000 * 2 ** attempt),
          );
        }

        const data = await response.json();

        if (data.error) {
          throw data.error;
        }

        return data.result;
      } catch (err) {
        console.error(`GenLayer RPC error (${method}):`, (err as Error).message || err);
        throw err;
      }
    },
  };
};

/**
 * Creates a GenLayer client instance for interacting with the network.
 *
 * @param config - Client configuration options
 * @param config.chain - Chain to connect to (localnet, testnetBradbury, etc.)
 * @param config.endpoint - Custom RPC endpoint URL; receives every method, including gen_*
 * @param config.account - Account or address for signing transactions
 * @param config.provider - EthereumProvider for wallet integration
 * @returns Configured client with contract, transaction, and staking methods
 */
export const createClient = (config: ClientConfig = {chain: localnet}): GenLayerClient<GenLayerChain> => {
  const baseChain = config.chain || localnet;
  // Copy instead of mutating: exported chain presets are shared by every client.
  // An explicit endpoint receives every method, so the preset's node RPC is dropped.
  const {genlayerNode: _presetNodeRpc, ...presetRpcUrls} = baseChain.rpcUrls as GenLayerChain["rpcUrls"];
  const chainConfig = config.endpoint
    ? {...baseChain, rpcUrls: {...presetRpcUrls, default: {...baseChain.rpcUrls.default, http: [config.endpoint]}}}
    : baseChain;

  const customTransport = custom(getCustomTransportConfig(config, chainConfig as GenLayerChain), {retryCount: 0, retryDelay: 0});
  const publicClient = createPublicClient(chainConfig as GenLayerChain, customTransport).extend(
    publicActions,
  );

  const baseClient = createViemClient({
    chain: chainConfig,
    transport: customTransport,
    ...(config.account ? {account: config.account} : {}),
  });

  const clientWithBasicActions = baseClient
    .extend(publicActions)
    .extend(walletActions)
    .extend(client => accountActions(client as unknown as GenLayerClient<GenLayerChain>, publicClient));

  const clientWithTransactionActions = {
    ...clientWithBasicActions,
    ...transactionActions(clientWithBasicActions as unknown as GenLayerClient<GenLayerChain>, publicClient),
    ...chainActions(clientWithBasicActions as unknown as GenLayerClient<GenLayerChain>),
    ...genlayerWalletActions(clientWithBasicActions as unknown as GenLayerClient<GenLayerChain>),
  } as unknown as GenLayerClient<GenLayerChain>;

  const clientWithAllActions = {
    ...clientWithTransactionActions,
    ...contractActions(clientWithTransactionActions as unknown as GenLayerClient<GenLayerChain>, publicClient),
  } as unknown as GenLayerClient<GenLayerChain>;

  const clientWithReceiptActions = {
    ...clientWithAllActions,
    ...receiptActions(clientWithAllActions as unknown as GenLayerClient<GenLayerChain>, publicClient),
  } as unknown as GenLayerClient<GenLayerChain>;

  const finalClient = {
    ...clientWithReceiptActions,
    ...stakingActions(clientWithReceiptActions as unknown as GenLayerClient<GenLayerChain>, publicClient),
    ...vestingActions(clientWithReceiptActions as unknown as GenLayerClient<GenLayerChain>, publicClient),
  } as unknown as GenLayerClient<GenLayerChain>;

  return finalClient;
};

export const createPublicClient = (
  chainConfig: GenLayerChain,
  customTransport: Transport,
): PublicClient<Transport, Chain> => {
  return createPublicViemClient({chain: chainConfig, transport: customTransport});
};
