// tests/client.test.ts
import {createClient} from "../src/client/client";
import {localnet} from "@/chains/localnet";
import {testnetBradbury} from "@/chains/testnetBradbury";
import {testnetClarke} from "@/chains/testnetClarke";
import {Address} from "../src/types/accounts";
import {createAccount, generatePrivateKey} from "../src/accounts/account";
import {vi} from "vitest";
import {TransactionHashVariant} from "../src/types/transactions";
import {zeroAddress} from "viem";

// Setup fetch mock
const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

// Store for gen_call parameters received by mockFetch
let lastGenCallParams: any = null;

describe("Client Creation", () => {
  it("should create a client for the localnet", () => {
    const client = createClient({chain: localnet});
    expect(client).toBeDefined();
    expect(client.chain).toBe(localnet);
  });

  it("should not change the shared chain preset when overriding the endpoint", () => {
    const defaultRpc = localnet.rpcUrls.default.http;
    const first = createClient({chain: localnet, endpoint: "https://first.example"});
    const second = createClient({chain: localnet, endpoint: "https://second.example"});
    expect(first.chain.rpcUrls.default.http).toEqual(["https://first.example"]);
    expect(second.chain.rpcUrls.default.http).toEqual(["https://second.example"]);
    expect(localnet.rpcUrls.default.http).toEqual(defaultRpc);
  });
});

describe("Client Overrides", () => {
  beforeEach(() => {
    mockFetch.mockReset();
    lastGenCallParams = null; // Reset for each test

    mockFetch.mockImplementation(async (url, options) => {
      let body = {};
      const bodyString = typeof options?.body === "string" ? options.body : null;

      if (bodyString) {
        try {
          body = JSON.parse(bodyString);
        } catch (e) {
          console.error("[TESTS] mockFetch: Failed to parse bodyString:", bodyString, "Error:", e);
          // Return a generic error if body parsing fails
          return {
            ok: false,
            status: 500,
            json: async () => ({error: {message: "mockFetch body parse error"}}),
          };
        }
      }

      const method = (body as any).method;
      // console.log(`[TESTS] mockFetch called: URL=${url}, Method=${method}, Body=`, body); // Optional: keep for debugging

      if (method === "gen_call") {
        // console.log("[TESTS] mockFetch: Handling gen_call");
        lastGenCallParams = (body as any).params; // Store the params for gen_call
        return {
          ok: true,
          json: async () => ({result: "0"}),
        };
      }

      console.warn(`[TESTS] mockFetch: Unhandled method - URL=${url}, Method=${method}, Body=`, body);
      return {
        ok: false,
        status: 404, // Not Found for unhandled methods
        json: async () => ({error: {message: `Unexpected fetch mock call to method: ${method}`}}),
      };
    });
  });

  afterEach(() => {
    // Restore any spies if they weren't restored in tests
    vi.restoreAllMocks();
  });

  it("should default to client account if no account is provided", async () => {
    const account = createAccount(generatePrivateKey());
    const client = createClient({
      chain: localnet,
      account: account,
    });

    // const requestSpy = vi.spyOn(client, "request"); // Removed spy

    const contractAddress = "0x1234567890123456789012345678901234567890";
    await client.readContract({
      address: contractAddress as Address,
      functionName: "testFunction",
      args: ["arg1", "arg2"],
      transactionHashVariant: TransactionHashVariant.LATEST_NONFINAL,
    });

    expect(lastGenCallParams).toEqual([
      {
        type: "read",
        to: contractAddress,
        from: account.address,
        data: expect.any(String), // The data is complex, checking type is often sufficient
        transaction_hash_variant: TransactionHashVariant.LATEST_NONFINAL,
      },
    ]);
  });

  it("should override client account if account is provided", async () => {
    const clientInternalAccount = createAccount(generatePrivateKey()); // Renamed for clarity
    const client = createClient({
      chain: localnet,
      account: clientInternalAccount,
    });

    const overrideAccount = createAccount(generatePrivateKey());

    // const requestSpy = vi.spyOn(client, "request"); // Removed spy

    const contractAddress = "0x1234567890123456789012345678901234567890";
    await client.readContract({
      account: overrideAccount,
      address: contractAddress as Address,
      functionName: "testFunction",
      args: ["arg1", "arg2"],
      transactionHashVariant: TransactionHashVariant.LATEST_FINAL,
    });

    expect(lastGenCallParams).toEqual([
      {
        type: "read",
        to: contractAddress,
        from: overrideAccount.address,
        data: expect.any(String),
        transaction_hash_variant: TransactionHashVariant.LATEST_FINAL,
      },
    ]);
  });

  it("should use client account if account is an address string and no override", async () => {
    // Clarified title
    const accountAddressString = "0x65e03a3e916CF1dC92d3C8E8186a89CfAB0D2bc2";
    const client = createClient({
      chain: localnet,
      account: accountAddressString, // Client's account is an address string
    });

    // const requestSpy = vi.spyOn(client, "request"); // Removed spy

    const contractAddress = "0x1234567890123456789012345678901234567890";
    await client.readContract({
      address: contractAddress as Address,
      functionName: "testFunction",
      args: ["arg1", "arg2"],
      // No stateStatus, no account override in this specific call to readContract
    });

    expect(lastGenCallParams).toEqual([
      {
        type: "read",
        to: contractAddress,
        from: accountAddressString, // Expecting the address string directly
        data: expect.any(String),
        transaction_hash_variant: TransactionHashVariant.LATEST_NONFINAL,
      },
    ]);
  });

  it("should use zero address when no account is provided anywhere", async () => {
    const client = createClient({
      chain: localnet,
      // No account provided on client
    });

    const contractAddress = "0x1234567890123456789012345678901234567890";
    await client.readContract({
      // No account override either
      address: contractAddress as Address,
      functionName: "testFunction",
      args: ["arg1", "arg2"],
    });

    expect(lastGenCallParams).toEqual([
      {
        type: "read",
        to: contractAddress,
        from: zeroAddress, // Should default to zero address
        data: expect.any(String),
        transaction_hash_variant: TransactionHashVariant.LATEST_NONFINAL,
      },
    ]);
  });
});

describe("RPC rate limiting", () => {
  beforeEach(() => mockFetch.mockReset());

  it("retries a rate-limited read", async () => {
    vi.useFakeTimers();
    try {
      mockFetch
        .mockResolvedValueOnce(new Response("", {status: 429}))
        .mockResolvedValueOnce(new Response(JSON.stringify({jsonrpc: "2.0", id: 1, result: "0x107d"})));
      const client = createClient({chain: localnet});
      const result = client.request({method: "eth_chainId"});
      await vi.runAllTimersAsync();
      await expect(result).resolves.toBe("0x107d");
      expect(mockFetch).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("never retries a rate-limited broadcast", async () => {
    mockFetch.mockResolvedValue(
      new Response(JSON.stringify({jsonrpc: "2.0", id: 1, error: {code: 429, message: "Rate Limit Exceeded"}}), {
        status: 429,
      }),
    );
    const client = createClient({chain: localnet});
    await expect(client.request({method: "eth_sendRawTransaction", params: ["0x01"]})).rejects.toBeDefined();
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});

describe.each([
  {chain: testnetClarke, NODE_RPC: "https://rpc.clarke.genlayer.com"},
  {chain: testnetBradbury, NODE_RPC: "https://rpc.bradbury.genlayer.com"},
])("Broadcast fallback on $chain.name", ({chain, NODE_RPC}) => {
  const CHAIN_RPC = "https://rpc.testnet-chain.genlayer.com";
  const RAW_TX = "0x02f86c";
  const TX_HASH = "0x" + "ab".repeat(32);
  const rpcResult = (result: unknown) => new Response(JSON.stringify({jsonrpc: "2.0", id: 1, result}));
  const rpcError = (code: number, message: string) =>
    new Response(JSON.stringify({jsonrpc: "2.0", id: 1, error: {code, message}}));
  const methodNotFound = () => rpcError(-32601, "method not found: eth_sendRawTransaction");
  const broadcast = (config: Parameters<typeof createClient>[0]) =>
    createClient(config).request({method: "eth_sendRawTransaction", params: [RAW_TX]});
  const calls = () => mockFetch.mock.calls.map(([url, init]) => ({url, ...JSON.parse(init.body)}));

  beforeEach(() => {
    mockFetch.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it("sends a broadcast only to the node when the node accepts it", async () => {
    mockFetch.mockResolvedValueOnce(rpcResult(TX_HASH));
    await expect(broadcast({chain})).resolves.toBe(TX_HASH);
    expect(calls().map(c => c.url)).toEqual([NODE_RPC]);
  });

  it("retries once on the fallback when the node does not implement the method", async () => {
    mockFetch.mockResolvedValueOnce(methodNotFound()).mockResolvedValueOnce(rpcResult(TX_HASH));
    await expect(broadcast({chain})).resolves.toBe(TX_HASH);
    expect(calls()).toMatchObject([
      {url: NODE_RPC, method: "eth_sendRawTransaction", params: [RAW_TX]},
      {url: CHAIN_RPC, method: "eth_sendRawTransaction", params: [RAW_TX]},
    ]);
  });

  it("recognises a method refusal that carries only a message", async () => {
    mockFetch
      .mockResolvedValueOnce(rpcError(-32000, "method not allowed on this host"))
      .mockResolvedValueOnce(rpcResult(TX_HASH));
    await expect(broadcast({chain})).resolves.toBe(TX_HASH);
    expect(calls().map(c => c.url)).toEqual([NODE_RPC, CHAIN_RPC]);
  });

  it("returns the fallback's error without a further attempt", async () => {
    mockFetch.mockResolvedValueOnce(methodNotFound()).mockResolvedValueOnce(rpcError(-32000, "nonce too low"));
    await expect(broadcast({chain})).rejects.toMatchObject({message: expect.stringContaining("nonce too low")});
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it.each([
    [-32000, "nonce too low"],
    [-32000, "replacement transaction underpriced"],
    [3, "execution reverted"],
    [-32000, "already known"],
    [-32603, "sender account does not exist"],
  ])("never retries elsewhere on error %i %s", async (code, message) => {
    mockFetch.mockResolvedValueOnce(rpcError(code, message));
    await expect(broadcast({chain})).rejects.toBeDefined();
    expect(calls().map(c => c.url)).toEqual([NODE_RPC]);
  });

  it("never retries elsewhere on a network failure or a rate limit", async () => {
    mockFetch.mockRejectedValueOnce(new TypeError("fetch failed"));
    await expect(broadcast({chain})).rejects.toBeDefined();
    expect(mockFetch).toHaveBeenCalledTimes(1);

    mockFetch.mockReset();
    mockFetch.mockResolvedValueOnce(new Response("", {status: 429}));
    await expect(broadcast({chain})).rejects.toBeDefined();
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("never sends another method to the fallback", async () => {
    for (const method of ["eth_call", "eth_getTransactionCount", "gen_call", "eth_sendTransaction"]) {
      mockFetch.mockReset();
      mockFetch.mockResolvedValueOnce(rpcError(-32601, `method not found: ${method}`));
      await expect(
        createClient({chain}).request({method: method as any, params: [] as any}),
      ).rejects.toBeDefined();
      expect(calls().map(c => c.url)).toEqual([NODE_RPC]);
    }
  });

  it("still falls back when the endpoint is the chain's own default RPC", async () => {
    for (const endpoint of [NODE_RPC, `${NODE_RPC}/`]) {
      mockFetch.mockReset();
      mockFetch.mockResolvedValueOnce(methodNotFound()).mockResolvedValueOnce(rpcResult(TX_HASH));
      await expect(broadcast({chain, endpoint})).resolves.toBe(TX_HASH);
      expect(calls().map(c => c.url)).toEqual([endpoint, CHAIN_RPC]);
    }
  });

  it("keeps everything on a custom endpoint", async () => {
    const endpoint = "https://my-node.example";
    mockFetch.mockResolvedValueOnce(methodNotFound());
    const client = createClient({chain, endpoint});
    expect(client.chain.broadcastFallbackRpcUrl).toBeUndefined();
    await expect(client.request({method: "eth_sendRawTransaction", params: [RAW_TX]})).rejects.toBeDefined();
    expect(calls().map(c => c.url)).toEqual([endpoint]);
    expect(chain.broadcastFallbackRpcUrl).toBe(CHAIN_RPC);
  });

  it("leaves a chain without a fallback unchanged", async () => {
    mockFetch.mockResolvedValueOnce(methodNotFound());
    await expect(broadcast({chain: localnet})).rejects.toMatchObject({code: -32601});
    expect(calls().map(c => c.url)).toEqual([localnet.rpcUrls.default.http[0]]);
  });
});
