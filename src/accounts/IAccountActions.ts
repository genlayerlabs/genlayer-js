import {Address, FundAmount, TransactionHash} from "@/types";

export type IAccountActions = {
  fundAccount: ({address, amount}: {address: Address; amount: FundAmount}) => Promise<TransactionHash>;
};
