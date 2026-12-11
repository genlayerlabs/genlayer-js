

## [2.2.1](https://github.com/genlayerlabs/genlayer-js/compare/v2.2.0...v2.2.1) (2026-12-11)


### Bug Fixes

* **chains:** use the GenLayer node RPC for testnetBradbury and testnetClarke, with a broadcast fallback ([#272](https://github.com/genlayerlabs/genlayer-js/issues/272)) ([833c3a0](https://github.com/genlayerlabs/genlayer-js/commit/833c3a0b59a73144080f8ed51b807fd8fb25518b)), closes [#236](https://github.com/genlayerlabs/genlayer-js/issues/236)

## [2.2.0](https://github.com/genlayerlabs/genlayer-js/compare/v2.1.0...v2.2.0) (2026-11-26)


### Features

* **chains:** add testnetClarke preset ✨ ([#267](https://github.com/genlayerlabs/genlayer-js/issues/267)) ([f187b50](https://github.com/genlayerlabs/genlayer-js/commit/f187b509b9b79944a17a216d0f00ba573fb088ba))

## [2.1.0](https://github.com/genlayerlabs/genlayer-js/compare/v2.0.0...v2.1.0) (2026-11-25)


### ⚠ BREAKING CHANGES

* **contracts:** VestingValidatorInitiateOperatorTransferOptions replaces
`newOperator: Address` with `registration: OperatorRegistrationProof`, which
must be built with createOperatorRegistration using the validator wallet as
registrar and the vesting contract as owner.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

* fix(chains): move Bradbury to Phase 3 and resync ABIs to consensus v0.6.0

- testnetBradbury: Phase 3 addresses from genlayer-consensus
  deployments/bradbury-phase-3.json (v0.6.0, 8805afb) for ConsensusMain,
  ConsensusData, Staking, FeeManager, RoundsStorage and Appeals.
- ConsensusMain ABI regenerated from v0.6.0 ConsensusMainWithFees: drops
  registerGhostContract, proposeReceiptWithMessages is now pure, adds
  TransactionLeaderReplaced, SuccessorPumpDeferred, deferRecoveredFinalization,
  pumpHeadBatchItem, pumpSuccessors, voidFrozenAppeal. Bundles the Queues
  TooFewValidatorsForAdmission error so admission reverts decode.
- SLASH_ABI: SlashedFromIdleness gains uint8 txStatus.
- studioConsensus: addTransaction returns bytes32 txId.
- consumer ABI fixture re-pinned to v0.6.0 (entries unchanged).
- check:chains reads the pinned Phase 3 deployment file.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

* fix(contracts): require explicit fees and support v0.6 NFTs and queues 🐛

* feat(contracts): send writes and deploys with explicit gas unestimated ✨

### Bug Fixes

* **contracts:** Bradbury Phase 3 tooling cut — explicit fees, v0.6 NFTs and queues ([#265](https://github.com/genlayerlabs/genlayer-js/issues/265)) ([9171177](https://github.com/genlayerlabs/genlayer-js/commit/9171177cc84c118283c3d4a0a32ad62493fef551)), closes [#208](https://github.com/genlayerlabs/genlayer-js/issues/208)

## [2.0.0](https://github.com/genlayerlabs/genlayer-js/compare/v2.0.0-rc.3...v2.0.0) (2026-11-23)

## [2.0.0-rc.3](https://github.com/genlayerlabs/genlayer-js/compare/v2.0.0-rc.2...v2.0.0-rc.3) (2026-11-10)


### Bug Fixes

* **fees:** stop double-counting the observed execution fee ([#242](https://github.com/genlayerlabs/genlayer-js/issues/242)) ([a9b97e7](https://github.com/genlayerlabs/genlayer-js/commit/a9b97e74b64c51d43f3a2c33a3932298c7fb304f)), closes [genlayerlabs/genlayer-js#241](https://github.com/genlayerlabs/genlayer-js/issues/241)

## [2.0.0-rc.2](https://github.com/genlayerlabs/genlayer-js/compare/v2.0.0-rc.1...v2.0.0-rc.2) (2026-10-19)


### Bug Fixes

* **consumers:** align staking and lifecycle reads with the v0.6 producer ([#220](https://github.com/genlayerlabs/genlayer-js/issues/220)) ([6ee12f8](https://github.com/genlayerlabs/genlayer-js/commit/6ee12f8607632192e3d857396b855d7590271fcd)), closes [genlayerlabs/genlayer-consensus#1403](https://github.com/genlayerlabs/genlayer-consensus/issues/1403)
* **fees:** price receipt floor with wrapper and terminal reserve ([#223](https://github.com/genlayerlabs/genlayer-js/issues/223)) ([4dabdf2](https://github.com/genlayerlabs/genlayer-js/commit/4dabdf296f5594a6dcce2c2af6e7d53168ab4397)), closes [#1692](https://github.com/genlayerlabs/genlayer-js/issues/1692)
* qualify Bradbury Phase 2 contracts and RPC identity ([#236](https://github.com/genlayerlabs/genlayer-js/issues/236)) ([b629021](https://github.com/genlayerlabs/genlayer-js/commit/b629021092e23db08fd884f982d8eb34682f7bad)), closes [#110](https://github.com/genlayerlabs/genlayer-js/issues/110) [#110](https://github.com/genlayerlabs/genlayer-js/issues/110)
* **release:** keep tag publish workflows active ([#218](https://github.com/genlayerlabs/genlayer-js/issues/218)) ([8c899cc](https://github.com/genlayerlabs/genlayer-js/commit/8c899cc53bdb17372782ac538a8d77e166be912a))

## [2.0.0-rc.1](https://github.com/genlayerlabs/genlayer-js/compare/v1.1.6...v2.0.0-rc.1) (2026-09-03)


### ⚠ BREAKING CHANGES

* **calldata:** method-call calldata now uses the "" key instead of
"method". Encoded bytes for every write/read/view/schema call change. Peers
must run the v0.6 genvm-manager (or a node/studio build that expects the ""
key).
* **fees:** move wildcard callKey sentinel to keccak256(empty), deploy key = bytes32(0) (#190)
* **fees:** estimation correctness, wait-for-decided semantics, v0.6 enum completeness (#187)

### Features

* **calldata:** move method-call key from "method" to "" (empty string) ([#192](https://github.com/genlayerlabs/genlayer-js/issues/192)) ([50a936c](https://github.com/genlayerlabs/genlayer-js/commit/50a936c4f0e436739851c8a4c47badcdd8c588dd))
* epoch-zero SDK helpers (getCurrentEpoch, isValidatorBelowMinStake) ([#194](https://github.com/genlayerlabs/genlayer-js/issues/194)) ([a338ad5](https://github.com/genlayerlabs/genlayer-js/commit/a338ad5646b4b53cb2df418a25dbef20a8cb5f11))
* **fees:** estimation correctness, wait-for-decided semantics, v0.6 enum completeness ([#187](https://github.com/genlayerlabs/genlayer-js/issues/187)) ([2af6928](https://github.com/genlayerlabs/genlayer-js/commit/2af6928e2587091fb33f5f703160c8a160606048))
* **fees:** integrate v0.6 tooling ([#180](https://github.com/genlayerlabs/genlayer-js/issues/180)) ([75f90e2](https://github.com/genlayerlabs/genlayer-js/commit/75f90e2c47297416b7273b0fa3967e207c4c3a6f)), closes [#168](https://github.com/genlayerlabs/genlayer-js/issues/168) [genlayer-testing-suite#78](https://github.com/genlayerlabs/genlayer-testing-suite/issues/78) [genlayer-cli#297](https://github.com/genlayerlabs/genlayer-cli/issues/297) [#170](https://github.com/genlayerlabs/genlayer-js/issues/170) [#168](https://github.com/genlayerlabs/genlayer-js/issues/168) [#172](https://github.com/genlayerlabs/genlayer-js/issues/172) [#173](https://github.com/genlayerlabs/genlayer-js/issues/173) [#174](https://github.com/genlayerlabs/genlayer-js/issues/174) [#175](https://github.com/genlayerlabs/genlayer-js/issues/175) [#176](https://github.com/genlayerlabs/genlayer-js/issues/176) [#177](https://github.com/genlayerlabs/genlayer-js/issues/177)
* proof-bearing validator joins (restores [#206](https://github.com/genlayerlabs/genlayer-js/issues/206), gated on its 4 companions) ([#208](https://github.com/genlayerlabs/genlayer-js/issues/208)) ([bae1eee](https://github.com/genlayerlabs/genlayer-js/commit/bae1eeeccedf0572047c59fc3d271794f83c4176)), closes [#207](https://github.com/genlayerlabs/genlayer-js/issues/207) [#1290](https://github.com/genlayerlabs/genlayer-js/issues/1290)
* **release:** add Studio dev preview channel ([#217](https://github.com/genlayerlabs/genlayer-js/issues/217)) ([facd9e9](https://github.com/genlayerlabs/genlayer-js/commit/facd9e9dc9a289d0110fe3b5b1a14a2938fe6e01))
* **sdk:** developer-NFT read/claim actions + nonce coercion fix ([#195](https://github.com/genlayerlabs/genlayer-js/issues/195)) ([60e8ca3](https://github.com/genlayerlabs/genlayer-js/commit/60e8ca3c253baa66f62e570ee4b4fdbd50cfa447))
* **staking,vesting,accounts:** provider-lane writes + native transfer ([#200](https://github.com/genlayerlabs/genlayer-js/issues/200)) ([bf42f13](https://github.com/genlayerlabs/genlayer-js/commit/bf42f13a66a2bb762e5ef1065eb89789b9c45d4a))
* vesting delegator actions + ABI ([#193](https://github.com/genlayerlabs/genlayer-js/issues/193)) ([6f691ce](https://github.com/genlayerlabs/genlayer-js/commit/6f691ce704092992216dce83e54447dbdeb8c3b2)), closes [#1154](https://github.com/genlayerlabs/genlayer-js/issues/1154)


### Bug Fixes

* align SDK consumers with the resolution-kernel train ([#212](https://github.com/genlayerlabs/genlayer-js/issues/212)) ([d7d3262](https://github.com/genlayerlabs/genlayer-js/commit/d7d32627e036cf57600558a099bb589ccc5c8d2a))
* build package during git prepare ([#198](https://github.com/genlayerlabs/genlayer-js/issues/198)) ([5788928](https://github.com/genlayerlabs/genlayer-js/commit/57889281db1e34df49abcf6129ffe6f347e4de4d))
* **fees:** add exact quote and decision parity ([#214](https://github.com/genlayerlabs/genlayer-js/issues/214)) ([b79622d](https://github.com/genlayerlabs/genlayer-js/commit/b79622d3ce79ffd6e579c1d1ec1f68fe13cc8ac1))
* **fees:** move wildcard callKey sentinel to keccak256(empty), deploy key = bytes32(0) ([#190](https://github.com/genlayerlabs/genlayer-js/issues/190)) ([7679ea0](https://github.com/genlayerlabs/genlayer-js/commit/7679ea064f6a3e8348b485d5b76013791c6fbd6e))
* include execution budget floor in fee defaults ([#186](https://github.com/genlayerlabs/genlayer-js/issues/186)) ([02eeabc](https://github.com/genlayerlabs/genlayer-js/commit/02eeabc9765de3768724a18f7c4fd9c1db0bb667))
* make git install build script self contained ([#197](https://github.com/genlayerlabs/genlayer-js/issues/197)) ([289839d](https://github.com/genlayerlabs/genlayer-js/commit/289839d13183013eac050e052999d45d392e09e0))
* resolve triggered transaction IDs from decision receipts ([#202](https://github.com/genlayerlabs/genlayer-js/issues/202)) ([0b7e3bd](https://github.com/genlayerlabs/genlayer-js/commit/0b7e3bd63aeab25beaf63c14956af6a458f56b06))
* support proof-bearing validator joins ([#206](https://github.com/genlayerlabs/genlayer-js/issues/206)) ([6f12738](https://github.com/genlayerlabs/genlayer-js/commit/6f1273885567ff5cda77b7459edfd6666c5859d0))


### Reverts

* Revert "fix: support proof-bearing validator joins (#206)" (#207) ([7666f0b](https://github.com/genlayerlabs/genlayer-js/commit/7666f0b73987aa75b7fcd1d62c2759364ce36824)), closes [#206](https://github.com/genlayerlabs/genlayer-js/issues/206) [#207](https://github.com/genlayerlabs/genlayer-js/issues/207)

## 1.1.8 (2026-05-06)


### Bug Fixes

* **ci:** add trigger comment to publish workflow ([#170](https://github.com/genlayerlabs/genlayer-js/issues/170)) ([a76bec3](https://github.com/genlayerlabs/genlayer-js/commit/a76bec395aaa927720ee0ce364899a64044dd43e)), closes [#168](https://github.com/genlayerlabs/genlayer-js/issues/168)

## 1.1.7 (2026-04-25)

## 1.1.6 (2026-04-24)

## 1.1.5 (2026-04-24)

## 1.1.4 (2026-04-24)

## 1.1.3 (2026-04-24)

## 1.1.2 (2026-04-23)


### Bug Fixes

* **accounts:** default getCurrentNonce to block="pending" ([#158](https://github.com/genlayerlabs/genlayer-js/issues/158)) ([b454681](https://github.com/genlayerlabs/genlayer-js/commit/b4546819b4c560d4e70dafcc1b57dae8959dacfc))

## 1.1.1 (2026-04-22)


### Bug Fixes

* **contracts:** default _validUntil to now + 1h instead of 0 ([#157](https://github.com/genlayerlabs/genlayer-js/issues/157)) ([530513f](https://github.com/genlayerlabs/genlayer-js/commit/530513fcac2427f508a8d2a1b0f90b406d9ee54d))

## 1.1.0 (2026-04-22)


### Features

* **contracts:** support getContractCode/Schema on non-Studio chains ([#156](https://github.com/genlayerlabs/genlayer-js/issues/156)) ([410a816](https://github.com/genlayerlabs/genlayer-js/commit/410a81658c4b9b54fe8bf1a73208456c5e632329))

## 1.0.0 (2026-04-22)


### ⚠ BREAKING CHANGES

* **staking:** both methods now require a `validator` address
(the ValidatorWallet, i.e. what validatorJoin() returned).

### Bug Fixes

* **staking:** route validatorDeposit/Exit via ValidatorWallet ([#155](https://github.com/genlayerlabs/genlayer-js/issues/155)) ([5d5749f](https://github.com/genlayerlabs/genlayer-js/commit/5d5749f64877110ba741da65e527a02635c634e6))

## 0.28.7 (2026-04-22)

## 0.28.6 (2026-04-22)


### Bug Fixes

* **chains:** refresh testnetAsimov + testnetBradbury from genlayer-networks ([#152](https://github.com/genlayerlabs/genlayer-js/issues/152)) ([2f93ced](https://github.com/genlayerlabs/genlayer-js/commit/2f93ced17c33b2025d292696be6327425fcca79c))

## 0.28.5 (2026-04-14)


### Bug Fixes

* **ci:** bump publish workflow to Node 24 to get npm 11 natively ([f5decf9](https://github.com/genlayerlabs/genlayer-js/commit/f5decf9cd7c641cb7c3b0b2c24b90c1f37707c26))

## 0.28.4 (2026-04-02)


### Bug Fixes

* **ci:** restore npm 11 upgrade for OIDC trusted publishing ([feb2baf](https://github.com/genlayerlabs/genlayer-js/commit/feb2bafff335d66cd5fb34e669ff67e3439afc8e))

## 0.28.2 (2026-04-01)


### Bug Fixes

* resolve merge conflict in gen_call comment ([16dc289](https://github.com/genlayerlabs/genlayer-js/commit/16dc2896a396ca65e19b02f080b2949dc1ea5b17))

## 0.28.1 (2026-04-01)

## 0.28.0 (2026-03-31)


### Features

* add appeal tracking methods and fix appealTransaction event handling ([c49b028](https://github.com/genlayerlabs/genlayer-js/commit/c49b02847c244046430025b9a71eb39caeb09e73))

## 0.27.9 (2026-03-31)


### Bug Fixes

* handle queued transactions and improve error messages ([6ffc48e](https://github.com/genlayerlabs/genlayer-js/commit/6ffc48efd1088e58fa54a0becbc50bd4d2ed307d))

## 0.27.8 (2026-03-31)

## 0.27.7 (2026-03-31)


### Bug Fixes

* route only signing methods through wallet provider ([11ec3a1](https://github.com/genlayerlabs/genlayer-js/commit/11ec3a1ffceae65d1cd78aec0e8d2eefff80dfe3))

## 0.27.6 (2026-03-30)


### Bug Fixes

* resolve pre-existing lint errors ([e018d1e](https://github.com/genlayerlabs/genlayer-js/commit/e018d1e579bfa90488cfcd705d68dc878bab1722))

## 0.27.5 (2026-03-30)


### Bug Fixes

* resolve pre-existing type errors in tests and source ([3deedbb](https://github.com/genlayerlabs/genlayer-js/commit/3deedbb795d5b8ca1edc6106f64c5c893e2befe9))

## 0.27.4 (2026-03-30)


### Bug Fixes

* type cast err as Error in RPC console.error ([e984091](https://github.com/genlayerlabs/genlayer-js/commit/e9840911b166631e4733ed4456d28f1528f56f9f))

## 0.27.3 (2026-03-27)


### Bug Fixes

* **ci:** git add sibling file in docs sync ([d54f9c3](https://github.com/genlayerlabs/genlayer-js/commit/d54f9c35b093c8c52d5e0275646db303111db03a))

## 0.27.2 (2026-03-27)


### Bug Fixes

* **ci:** use sibling file pattern for docs sync ([4c6598d](https://github.com/genlayerlabs/genlayer-js/commit/4c6598d56aecb3648e71b475f7a5c948e42708a0))

## 0.27.1 (2026-03-27)


### Bug Fixes

* **docs:** strip badges and emojis from README when syncing to docs ([4c9ff8a](https://github.com/genlayerlabs/genlayer-js/commit/4c9ff8a388d4ebb7e8ea477180c03fae722e5086))

## 0.27.0 (2026-03-27)


### Features

* **docs:** multi-page API reference with param tables, README as index ([6918c55](https://github.com/genlayerlabs/genlayer-js/commit/6918c5575e44d928349643604d15eed57af7ff6d))

## 0.26.5 (2026-03-27)


### Bug Fixes

* **ci:** clean old docs before syncing ([a3a8033](https://github.com/genlayerlabs/genlayer-js/commit/a3a80338be6148bddc48fd303ad551396b36d3a9))

## 0.26.4 (2026-03-27)


### Bug Fixes

* **docs:** single-page API reference instead of TypeDoc module split ([edea2a5](https://github.com/genlayerlabs/genlayer-js/commit/edea2a5caeac58ec1910701691bd01e0cba13c2d))

## 0.26.3 (2026-03-27)


### Bug Fixes

* **ci:** push docs directly to main instead of PR ([eaba6ad](https://github.com/genlayerlabs/genlayer-js/commit/eaba6adec6803bdd0b4968e3f0763cf22107acd1))

## 0.26.2 (2026-03-27)


### Bug Fixes

* **ci:** replace peter-evans/create-pull-request with gh pr create ([1a0ad29](https://github.com/genlayerlabs/genlayer-js/commit/1a0ad29d23700da91e2b7c291888a01590269fc0))

## 0.26.1 (2026-03-27)


### Bug Fixes

* **ci:** use GitHub App token for docs sync ([d9b9869](https://github.com/genlayerlabs/genlayer-js/commit/d9b986983d7fa006e91dc8eeb41bab848debc31c))

## 0.26.0 (2026-03-27)


### Features

* Add TypeDoc API reference generation and docs sync ([653b949](https://github.com/genlayerlabs/genlayer-js/commit/653b949f6cc116be5d79418dc7004dc4ce795616))

## 0.25.0 (2026-03-27)


### Features

* Add debugTraceTransaction method ([b145b01](https://github.com/genlayerlabs/genlayer-js/commit/b145b0184e869e38d8f5b8f2f91ae2ca44e07877))

## 0.24.0 (2026-03-27)


### Features

* Expose txExecutionResult, messages, and getTriggeredTransactionIds ([5577ee6](https://github.com/genlayerlabs/genlayer-js/commit/5577ee63e43c37ec24590639cc00e8b7eddc6f7b))

## 0.23.1 (2026-03-22)


### Bug Fixes

* extract GenLayer txId from NewTransaction event for external wallet transactions ([5fbb411](https://github.com/genlayerlabs/genlayer-js/commit/5fbb4114453335b8991516d2e7514d9aaf8a7a8a))

## 0.23.0 (2026-03-20)


### Features

* add validatorMinStake and delegatorMinStake to getEpochInfo ([5810e25](https://github.com/genlayerlabs/genlayer-js/commit/5810e25c72f9b5b1fbbaf9b63c4b3f81f9cf0f72))

## 0.22.1 (2026-03-19)


### Bug Fixes

* use HTTPS domain RPC URLs for testnets ([0992eba](https://github.com/genlayerlabs/genlayer-js/commit/0992eba574aac0ad0a6ce980d369b0ab2e8a59f2))

## 0.22.0 (2026-03-19)


### Features

* add getMinAppealBond and auto-bond appeal support ([5304b82](https://github.com/genlayerlabs/genlayer-js/commit/5304b822d35de65f80d7570182eee3e011cfb3ca))

## 0.21.3 (2026-03-18)


### Bug Fixes

* handle object response from gen_call on testnet ([#147](https://github.com/genlayerlabs/genlayer-js/issues/147)) ([5eeaa7c](https://github.com/genlayerlabs/genlayer-js/commit/5eeaa7c789627eef29fb827dcdc05bf76f15ff4e))

## 0.21.2 (2026-03-17)


### Bug Fixes

* Bradbury ABI compatibility and testnet RPC ([#145](https://github.com/genlayerlabs/genlayer-js/issues/145)) ([34de39f](https://github.com/genlayerlabs/genlayer-js/commit/34de39fdb52b3029547a59770d82fda3057f2d6d))

## 0.21.1 (2026-03-16)


### Bug Fixes

* **decoders:** guard against undefined fields on Bradbury testnet ([#144](https://github.com/genlayerlabs/genlayer-js/issues/144)) ([328ed5c](https://github.com/genlayerlabs/genlayer-js/commit/328ed5cb8045f3bdedbb2212d1e26ee7a73f7550))

## 0.21.0 (2026-03-11)


### Features

* add testnet-bradbury chain configuration ([#143](https://github.com/genlayerlabs/genlayer-js/issues/143)) ([d590318](https://github.com/genlayerlabs/genlayer-js/commit/d5903180ec1b9cd9d2cf7bb083a63d00d7db4c13))

## 0.20.3 (2026-03-09)

## 0.20.2 (2026-03-08)


### Bug Fixes

* default jsonSafeReturn to true in readContract ([5426c1b](https://github.com/genlayerlabs/genlayer-js/commit/5426c1babfababb6e2d74be213207a4593c4b9b2))

## 0.20.1 (2026-02-25)

## 0.20.0 (2026-02-25)


### Features

* **transactions:** add cancelTransaction method ([#139](https://github.com/genlayerlabs/genlayer-js/issues/139)) ([d1d3bf4](https://github.com/genlayerlabs/genlayer-js/commit/d1d3bf4084e4d38e2f31e78419315ce332f7a690)), closes [#1444](https://github.com/genlayerlabs/genlayer-js/issues/1444)

## 0.19.5 (2026-02-19)


### Bug Fixes

* **wallet:** detect nested provider ABI mismatch errors ([#137](https://github.com/genlayerlabs/genlayer-js/issues/137)) ([fafaf08](https://github.com/genlayerlabs/genlayer-js/commit/fafaf082a4221dda055f762b8cb96ad20db59f86))

## 0.19.4 (2026-02-19)


### Bug Fixes

* **wallet:** avoid prepareTransactionRequest for injected providers ([#136](https://github.com/genlayerlabs/genlayer-js/issues/136)) ([89a12ed](https://github.com/genlayerlabs/genlayer-js/commit/89a12ed09e726a9f0cc20973a5a9bd804d9b603b))

## 0.19.3 (2026-02-19)


### Bug Fixes

* detect viem InternalRpcError details for ABI fallback ([8b6e33a](https://github.com/genlayerlabs/genlayer-js/commit/8b6e33a175a717200b5853b429f406bbe6a7b015))

## 0.19.2 (2026-02-19)


### Bug Fixes

* retry addTransaction with alternate ABI on mismatch ([cdd5932](https://github.com/genlayerlabs/genlayer-js/commit/cdd5932f2a1a2476967b3c8d541fd50f3818b413))

## 0.19.1 (2026-02-19)


### Bug Fixes

* support addTransaction ABI v5/v6 on local and studio ([ba7d524](https://github.com/genlayerlabs/genlayer-js/commit/ba7d524b09035e689e3b1264153eabad0a283698))

## 0.19.0 (2026-02-17)


### Features

* export buildGenVmPositionalArgs from package ([475f063](https://github.com/genlayerlabs/genlayer-js/commit/475f0636c050353dd8830e64c24f247845d89a14))

## 0.18.14 (2026-02-16)


### Bug Fixes

* preserve primitive values in simplifyTransactionReceipt ([ce6fdd7](https://github.com/genlayerlabs/genlayer-js/commit/ce6fdd734395d1402a4f20b897a481cb046e75f6))

## 0.18.13 (2026-02-16)

## 0.18.10 (2026-02-07)

## 0.18.9 (2025-12-12)

## 0.18.8 (2025-12-05)

## 0.18.7 (2025-12-04)


### Bug Fixes

* Decodes contract error messages ([#127](https://github.com/genlayerlabs/genlayer-js/issues/127)) ([0a82545](https://github.com/genlayerlabs/genlayer-js/commit/0a82545e994144229950ad2d156c20233102a8c4))

## 0.18.6 (2025-12-04)


### Features

* Fetch epoch zero minimum duration ([#126](https://github.com/genlayerlabs/genlayer-js/issues/126)) ([89c2261](https://github.com/genlayerlabs/genlayer-js/commit/89c22611d6bf70e83d02f5922ba3e18d912abb2d))

## 0.18.5 (2025-12-03)

## 0.18.4 (2025-11-11)


### Bug Fixes

* differentiate chains using the studio from testnet ([#122](https://github.com/genlayerlabs/genlayer-js/issues/122)) ([1fa8d4c](https://github.com/genlayerlabs/genlayer-js/commit/1fa8d4cd0856d9eb437902f330feb1de4782d112))

## 0.18.3 (2025-11-03)


### Bug Fixes

* default to zero address for read operations when account not provided ([#121](https://github.com/genlayerlabs/genlayer-js/issues/121)) ([6a1b47a](https://github.com/genlayerlabs/genlayer-js/commit/6a1b47aeafaeb807d5219abbb88e10041c03030e))

## 0.18.2 (2025-09-18)


### Bug Fixes

* **transactions:** handle all DECIDED states in waitForTransactionReceipt ([#116](https://github.com/genlayerlabs/genlayer-js/issues/116)) ([78433d7](https://github.com/genlayerlabs/genlayer-js/commit/78433d7224298ab418ca16a87de497149b66b5f7))

## 0.18.1 (2025-09-11)


### Bug Fixes

* replace hardcoded gas 21000 ([#115](https://github.com/genlayerlabs/genlayer-js/issues/115)) ([8eacd5d](https://github.com/genlayerlabs/genlayer-js/commit/8eacd5dbba9ae85f0232ec525076582ea8b6b045))

## 0.18.0 (2025-09-04)


### Features

* format in genlayer js to convert to an object ([#107](https://github.com/genlayerlabs/genlayer-js/issues/107)) ([3ca4076](https://github.com/genlayerlabs/genlayer-js/commit/3ca40765bc03e8d7174c8e337e6104ccea455e5a))

## 0.17.1 (2025-09-03)


### Bug Fixes

* returning the whole data when an error occurs ([#111](https://github.com/genlayerlabs/genlayer-js/issues/111)) ([bebb025](https://github.com/genlayerlabs/genlayer-js/commit/bebb025a0f07d4ed05783e1a77abe76979fc4ac0))

## 0.17.0 (2025-09-03)


### Features

* allow gen_call write through `simulateWriteContract` ([#112](https://github.com/genlayerlabs/genlayer-js/issues/112)) ([734c0e6](https://github.com/genlayerlabs/genlayer-js/commit/734c0e61d9ddd13678f424ca6bd754ad1f4df3bb))

## 0.16.0 (2025-09-03)


### Features

* **contracts,types:** add getContractCode via gen_getContractCode RPC ([#109](https://github.com/genlayerlabs/genlayer-js/issues/109)) ([3fcc934](https://github.com/genlayerlabs/genlayer-js/commit/3fcc934a73b312747d53831f63d8c2e903534b3f))

## 0.15.1 (2025-09-02)


### Bug Fixes

* **client:** disable viem transport retries (retryCount=0) to avoid duplicate requests ([#110](https://github.com/genlayerlabs/genlayer-js/issues/110)) ([dc2d623](https://github.com/genlayerlabs/genlayer-js/commit/dc2d623bb0a2bf96416e1590ddbcbf78adf9f9a7))

## 0.15.0 (2025-08-18)


### Features

* add custom provider support for wallet framework integration ([#105](https://github.com/genlayerlabs/genlayer-js/issues/105)) ([9fdaf6f](https://github.com/genlayerlabs/genlayer-js/commit/9fdaf6f7b52c58cabe8aee48e31317757be7637b))

## 0.14.2 (2025-08-14)

## 0.14.1 (2025-08-13)

## 0.14.0 (2025-07-30)


### Features

* expose encode and decode methods ([#102](https://github.com/genlayerlabs/genlayer-js/issues/102)) ([c9e0719](https://github.com/genlayerlabs/genlayer-js/commit/c9e07191c52cd4fecc9295172a7087ade896ccd7))

## 0.13.0 (2025-07-23)


### Features

* simplify transaction receipt ([#101](https://github.com/genlayerlabs/genlayer-js/issues/101)) ([be78ac6](https://github.com/genlayerlabs/genlayer-js/commit/be78ac6b5871a4d61349bacf87b5fb0da61b1a90))

## 0.12.1 (2025-07-21)


### Bug Fixes

* default transaction hash variant ([#100](https://github.com/genlayerlabs/genlayer-js/issues/100)) ([d8926b1](https://github.com/genlayerlabs/genlayer-js/commit/d8926b16f8983df805da713091297a5d353e9332))

## 0.12.0 (2025-07-15)


### Features

* add payable to ContractMethod ([#96](https://github.com/genlayerlabs/genlayer-js/issues/96)) ([011a749](https://github.com/genlayerlabs/genlayer-js/commit/011a7498ffce22a34d20d9fb88a72e7c56badaf9))

## 0.11.2 (2025-07-10)


### Bug Fixes

* handle new leader receipt and decode eq outputs ([#98](https://github.com/genlayerlabs/genlayer-js/issues/98)) ([fadb53d](https://github.com/genlayerlabs/genlayer-js/commit/fadb53d5f8946074a80047003323a0bd3d4f8108))

## 0.11.1 (2025-07-09)

## 0.11.0 (2025-05-28)


### Features

* also export studionet as genlayer chain ([#87](https://github.com/genlayerlabs/genlayer-js/issues/87)) ([a686581](https://github.com/genlayerlabs/genlayer-js/commit/a686581203d5a62db40526b66498f952ed2f7dcd))

## 0.10.0 (2025-05-22)


### Features

* adjust submitAppeal call to consensus smart contract ([#80](https://github.com/genlayerlabs/genlayer-js/issues/80)) ([9e4a88e](https://github.com/genlayerlabs/genlayer-js/commit/9e4a88ed9a094af067302f8c4aa170c7129bf53d))

## 0.9.5 (2025-05-21)


### Bug Fixes

* update readContract with TransactionHashVariant ([#86](https://github.com/genlayerlabs/genlayer-js/issues/86)) ([7cbeb04](https://github.com/genlayerlabs/genlayer-js/commit/7cbeb040b55c4bc3acf173bdae51da51deef7a83))

## 0.9.4 (2025-05-20)


### Bug Fixes

* remove DXP-298 code ([#85](https://github.com/genlayerlabs/genlayer-js/issues/85)) ([3db4cff](https://github.com/genlayerlabs/genlayer-js/commit/3db4cffedd1a53396d390883dcdee5d26f775d72))

## 0.9.3 (2025-05-14)

## 0.9.2 (2025-05-14)

## 0.9.1 (2025-05-09)

## 0.9.0 (2025-03-12)


### Features

* decoding params ([#77](https://github.com/genlayerlabs/genlayer-js/issues/77)) ([ada41ce](https://github.com/genlayerlabs/genlayer-js/commit/ada41ce375eaf6a94886bc50c13c3f0df247d7c2))

## 0.8.0 (2025-03-12)


### Features

* overwrite defaultConsensusMaxRotations ([#75](https://github.com/genlayerlabs/genlayer-js/issues/75)) ([8d64b42](https://github.com/genlayerlabs/genlayer-js/commit/8d64b428d8232394cfe1ac5b56edba7c1837d0e5))

## 0.7.0 (2025-03-05)


### Features

* connect ([#58](https://github.com/genlayerlabs/genlayer-js/issues/58)) ([7e396c7](https://github.com/genlayerlabs/genlayer-js/commit/7e396c765536ef0ec1a81c259c113587dc6de8ee))

## 0.6.4 (2025-02-04)


### Bug Fixes

* override chain endpoint if extra config provided ([#68](https://github.com/genlayerlabs/genlayer-js/issues/68)) ([215185a](https://github.com/genlayerlabs/genlayer-js/commit/215185a4f96d44a60ea1ad4b55c71bd0bdc489f6))

## 0.6.3 (2025-01-28)

## 0.6.2 (2025-01-20)

## 0.6.1 (2025-01-14)


### Bug Fixes

* refactor abi to prevent confusion ([#51](https://github.com/genlayerlabs/genlayer-js/issues/51)) ([6ccb09e](https://github.com/genlayerlabs/genlayer-js/commit/6ccb09eba33eaedb147a0dde5112f54d56dd1e09))

## 0.6.0 (2025-01-09)


### Features

* add stateStatus in readContract ([#50](https://github.com/genlayerlabs/genlayer-js/issues/50)) ([a9bcf8d](https://github.com/genlayerlabs/genlayer-js/commit/a9bcf8d83890448b85282ceb0c33060a19ea4e9a))

## 0.5.0 (2025-01-08)


### Features

* add customtransport to use both wallet and local private keys ([#48](https://github.com/genlayerlabs/genlayer-js/issues/48)) ([905a123](https://github.com/genlayerlabs/genlayer-js/commit/905a12358c154e6ae865773b809952c8cc9c75b9))

## 0.4.8 (2024-12-18)


### Bug Fixes

* added GenVM decoder to readContract method ([#42](https://github.com/genlayerlabs/genlayer-js/issues/42)) ([096d36d](https://github.com/genlayerlabs/genlayer-js/commit/096d36de06d3f4d341f6532ddead694c1882651d))

## 0.4.7 (2024-12-03)

## 0.4.6 (2024-12-02)

## 0.4.5 (2024-12-02)


### Bug Fixes

* set leaderOnly parameter camelCase ([#35](https://github.com/genlayerlabs/genlayer-js/issues/35)) ([a6a4cae](https://github.com/genlayerlabs/genlayer-js/commit/a6a4caed8ab2784c2de202e34429c68eeeb0482d))

## 0.4.4 (2024-11-28)

## 0.4.3 (2024-11-26)


### Bug Fixes

* readContract return type ([#32](https://github.com/genlayerlabs/genlayer-js/issues/32)) ([8222453](https://github.com/genlayerlabs/genlayer-js/commit/82224530cf5c28b17b43943fad92cd5782ecf1be))

## 0.4.2 (2024-11-22)


### Bug Fixes

* types ([#29](https://github.com/genlayerlabs/genlayer-js/issues/29)) ([d8f16fd](https://github.com/genlayerlabs/genlayer-js/commit/d8f16fdb739e32e6eea52a38e23d96a4433728ad))

## 0.4.1 (2024-11-20)

## 0.4.0 (2024-11-14)


### Features

* add contract schema methods ([#26](https://github.com/genlayerlabs/genlayer-js/issues/26)) ([7dc726f](https://github.com/genlayerlabs/genlayer-js/commit/7dc726fa4fc8769feaec07a50149956d7c2a2035))

## 0.3.4 (2024-11-14)


### Bug Fixes

* allow accounts to be nullable in `readContract` and add `sim_getTransactionsForAddress` method ([#16](https://github.com/genlayerlabs/genlayer-js/issues/16)) ([ea4bb6c](https://github.com/genlayerlabs/genlayer-js/commit/ea4bb6cb53809f6c17a3794ed35aede979bd89e5))

## 0.3.3 (2024-11-11)

## 0.3.2 (2024-11-06)

## 0.3.1 (2024-10-28)

## 0.3.0 (2024-10-25)


### Features

* add deploy contract action ([#17](https://github.com/genlayerlabs/genlayer-js/issues/17)) ([23d5bc2](https://github.com/genlayerlabs/genlayer-js/commit/23d5bc28fb58c73d64b1fd629185a0565d84cb91))

## 0.2.0 (2024-10-17)


### Features

* implement genvm calldata ([#14](https://github.com/genlayerlabs/genlayer-js/issues/14)) ([d9a1abd](https://github.com/genlayerlabs/genlayer-js/commit/d9a1abdfb5eef13e5c77433db546953369087e04))

## 0.1.2 (2024-10-03)

## 0.1.1 (2024-10-03)

## 0.1.0 (2024-10-01)


### Features

* expose private key generation and extended account creation from a previous private key ([#10](https://github.com/genlayerlabs/genlayer-js/issues/10)) ([d43940b](https://github.com/genlayerlabs/genlayer-js/commit/d43940b7237450a0893823b18b4d0ed2e3e42790))

## 0.0.5 (2024-09-30)
