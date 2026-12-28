import {connect} from "./connect";
import {GenLayerClient, GenLayerChain, Network, SnapSource} from "@/types";
import {metamaskClient} from "@/wallet/metamaskClient";


/** The members of the client that this module actually uses. */
type WalletActionsClient = Pick<
  GenLayerClient<GenLayerChain>,
  "chain"
>;

export function walletActions(client: WalletActionsClient) {
  return {
    connect: (network?: Network, snapSource?: SnapSource) => connect(client, network, snapSource),
    metamaskClient: (snapSource: SnapSource = "npm") => metamaskClient(snapSource),
  };
}
