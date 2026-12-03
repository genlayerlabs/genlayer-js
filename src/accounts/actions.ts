import {Address as ViemAddress, PublicClient, TransactionReceipt} from "viem";
import {GenLayerClient, TransactionHash, GenLayerChain, Address, FundAmount} from "../types";
import {localnet} from "../chains";

// JSON.stringify switches to exponent notation at 1e21.
const JSON_EXPONENT_THRESHOLD = 10n ** 21n;

/**
 * Normalizes a funding amount in wei to the value sent over JSON-RPC.
 * Accepts a non-negative integer as a bigint, a number, or a decimal or
 * 0x-prefixed hex string.
 *
 * The result is a JSON number whenever that number carries the amount
 * exactly, which every Studio version accepts. Otherwise it is a decimal
 * string: from 1e21 upwards JavaScript serializes numbers in exponent
 * notation, and most larger integers are not representable as a number at
 * all. String amounts need a Studio release that parses them.
 */
export function toFundAmountParam(amount: FundAmount): number | string {
  let wei: bigint;
  if (typeof amount === "bigint") {
    wei = amount;
  } else if (typeof amount === "number") {
    if (!Number.isInteger(amount)) {
      throw new Error(`Invalid fund amount ${amount}: expected an integer number of wei`);
    }
    wei = BigInt(amount);
  } else if (typeof amount === "string" && /^(?:\d+|0[xX][0-9a-fA-F]+)$/.test(amount.trim())) {
    wei = BigInt(amount.trim());
  } else {
    throw new Error(
      `Invalid fund amount ${JSON.stringify(amount)}: expected an integer number of wei as a bigint, number, or decimal/hex string`,
    );
  }
  if (wei < 0n) {
    throw new Error(`Invalid fund amount ${wei}: must not be negative`);
  }
  if (wei < JSON_EXPONENT_THRESHOLD && BigInt(Number(wei)) === wei) {
    return Number(wei);
  }
  return wei.toString();
}

export function accountActions(client: GenLayerClient<GenLayerChain>, publicClient: PublicClient) {
  return {
    /**
     * Credits `amount` wei to `address` on a local Studio node.
     *
     * Amounts a JSON number cannot carry exactly are sent as a decimal string:
     * from 1e21 wei (1,000 GEN) upwards JavaScript serializes numbers in
     * exponent notation (`1e+21`), which the node rejects. Those need a Studio
     * release that parses string amounts. Prefer a `bigint` (e.g.
     * `parseEther("1000")`); a `number` is converted exactly as held, so one
     * computed in floating point may already be imprecise.
     */
    fundAccount: async ({
      address,
      amount,
    }: {
      address: Address;
      amount: FundAmount;
    }): Promise<TransactionHash> => {
      if (client.chain?.id !== localnet.id) {
        throw new Error("Client is not connected to the localnet");
      }

      return client.request({
        method: "sim_fundAccount",
        params: [address, toFundAmountParam(amount)],
      }) as Promise<TransactionHash>;
    },
    /**
     * Returns the transaction count (next nonce) for an address.
     *
     * Defaults to `"pending"` so that rapid sequential submissions from the
     * same account receive distinct nonces. Two submissions issued before the
     * first confirms would otherwise both see the same `"latest"` count and
     * collide with an "already known" or "replacement underpriced" error.
     *
     * Pass `block: "latest"` explicitly for confirmed-only state
     * (e.g. reconciliation tooling comparing against on-chain finality).
     */
    getCurrentNonce: async ({
      address,
      block = "pending",
    }: {
      address: Address;
      block?: string;
    }): Promise<number> => {
      const addressToUse = address || client.account?.address;

      if (!addressToUse) {
        throw new Error("No address provided and no account is connected");
      }
      const count = await client.request({
        method: "eth_getTransactionCount",
        params: [addressToUse, block],
      });
      // The RPC returns a hex quantity string; callers (and the declared return
      // type) expect a number. Passing the raw string into viem's transaction
      // serializer encodes the ASCII characters as the nonce bytes.
      return Number(count);
    },
    /**
     * Sends a native GEN transfer from the connected account.
     *
     * Local-key only: mirrors the staking/vesting executeWrite local lane 1:1
     * (estimateGas → pending nonce → legacy prepareTransactionRequest → sign →
     * sendRawTransaction → wait for receipt). Address-only / injected-provider
     * accounts are intentionally rejected — provider-signed transfers are the
     * wallet's own responsibility.
     */
    transfer: async ({to, value}: {to: Address; value: bigint}): Promise<TransactionReceipt> => {
      const account = client.account;
      if (!account || account.type !== "local" || !account.signTransaction) {
        throw new Error(
          "transfer requires a local-key account. Initialize the client with a private-key account created via createAccount().",
        );
      }

      let gasLimit: bigint;
      try {
        gasLimit = await publicClient.estimateGas({
          account,
          to: to as ViemAddress,
          value,
        });
      } catch {
        gasLimit = 21000n;
      }

      const nonce = await publicClient.getTransactionCount({
        address: account.address as ViemAddress,
        blockTag: "pending",
      });

      const txRequest = await publicClient.prepareTransactionRequest({
        account,
        to: to as ViemAddress,
        value,
        type: "legacy",
        nonce,
        gas: gasLimit,
        chain: client.chain,
      });

      const signTransaction = account.signTransaction;
      const serializedTx = await signTransaction(txRequest as Parameters<typeof signTransaction>[0]);
      const hash = await publicClient.sendRawTransaction({serializedTransaction: serializedTx});
      const receipt = await publicClient.waitForTransactionReceipt({hash});

      if (receipt.status === "reverted") {
        throw new Error(`Transfer reverted (tx: ${hash})`);
      }

      return receipt;
    },
  };
}
