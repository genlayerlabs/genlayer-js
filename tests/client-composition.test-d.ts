import {expectTypeOf, test} from "vitest";
import type {GenLayerChain, GenLayerClient} from "@/types";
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
