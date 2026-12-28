import {expectTypeOf, test} from "vitest";
import type {GenLayerChain, GenLayerClient, GenLayerMethod} from "@/types";
import type {accountActions} from "../src/accounts/actions";
import type {contractActions} from "../src/contracts/actions";
import type {receiptActions, transactionActions} from "../src/transactions/actions";
import type {stakingActions} from "../src/staking/actions";
import type {vestingActions} from "../src/vesting/actions";
import type {walletActions as genlayerWalletActions} from "../src/wallet/actions";
import type {chainActions} from "../src/chains/actions";
import type {createClient} from "../src/client/client";

type Client = GenLayerClient<GenLayerChain>;

type Composed = ReturnType<typeof accountActions> &
  ReturnType<typeof transactionActions> &
  ReturnType<typeof chainActions> &
  ReturnType<typeof genlayerWalletActions> &
  ReturnType<typeof contractActions> &
  ReturnType<typeof receiptActions> &
  ReturnType<typeof stakingActions> &
  ReturnType<typeof vestingActions>;

// createClient builds its result without a type assertion, so the compiler checks the
// composition against GenLayerClient. These tests pin the contract that check relies on.
test("an incomplete composition is not a GenLayerClient", () => {
  // Without the vesting actions the client is rejected.
  type WithoutVesting = Omit<Client, keyof ReturnType<typeof vestingActions>>;
  expectTypeOf<WithoutVesting>().not.toMatchTypeOf<Client>();

  // Same for the staking, receipt and contract actions.
  type WithoutStaking = Omit<Client, keyof ReturnType<typeof stakingActions>>;
  expectTypeOf<WithoutStaking>().not.toMatchTypeOf<Client>();
  type WithoutReceipts = Omit<Client, keyof ReturnType<typeof receiptActions>>;
  expectTypeOf<WithoutReceipts>().not.toMatchTypeOf<Client>();
});

test("the action factories provide every GenLayer-specific member of GenLayerClient", () => {
  // Members that viem's own client does not have must come from an action factory.
  type FromFactories = keyof Composed;
  type Missing = Exclude<
    keyof Client,
    FromFactories | keyof import("viem").PublicActions | keyof import("viem").WalletActions | keyof import("viem").Client
  >;
  expectTypeOf<Missing>().toEqualTypeOf<never>();
});

test("createClient returns a GenLayerClient", () => {
  expectTypeOf<ReturnType<typeof createClient>>().toEqualTypeOf<Client>();
});

test("request keeps viem's inferred return types for overlapping Ethereum methods", async () => {
  const client = null as unknown as Client;
  const sent = await client.request({method: "eth_sendRawTransaction", params: ["0x00"]});
  expectTypeOf(sent).toEqualTypeOf<`0x${string}`>();
  void sent.slice(2);

  const count = await client.request({
    method: "eth_getTransactionCount",
    params: ["0x1234567890123456789012345678901234567890", "latest"],
  });
  expectTypeOf(count).toEqualTypeOf<`0x${string}`>();
  void BigInt(count);

  const gas = await client.request({
    method: "eth_estimateGas",
    params: [{to: "0x1234567890123456789012345678901234567890"}],
  });
  expectTypeOf(gas).toEqualTypeOf<`0x${string}`>();
  void BigInt(gas);
});

test("request still accepts viem's bundler and paymaster methods", async () => {
  const client = null as unknown as Client;
  const entryPoints = await client.request({method: "eth_supportedEntryPoints"});
  expectTypeOf(entryPoints).toEqualTypeOf<readonly `0x${string}`[]>();
});

test("request accepts a GenLayerMethod variable", async () => {
  const client = null as unknown as Client;
  const forward = (req: GenLayerMethod) => client.request(req);
  // The loose request shapes GenLayerMethod has always allowed.
  const call: GenLayerMethod = {method: "eth_call", params: [{}, "latest"]};
  const raw: GenLayerMethod = {method: "eth_sendRawTransaction", params: ["0x00"]};
  void forward(call);
  void forward(raw);
  void client.request({method: "eth_getTransactionCount", params: ["0x1234567890123456789012345678901234567890", "pending"]});
});
