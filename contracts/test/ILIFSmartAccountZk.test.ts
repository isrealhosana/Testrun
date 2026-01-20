import { expect } from "chai";
import { ethers } from "hardhat";
import { ILIFSmartAccountZk, MockZkIdentityRegistry, MockEntryPoint } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("ILIFSmartAccountZk - zkSync Integration", function () {
    let entryPoint: MockEntryPoint;
    let zkRegistry: MockZkIdentityRegistry;
    let account: ILIFSmartAccountZk;
    let owner: SignerWithAddress;
    let otherAccount: SignerWithAddress;
    let identityCommitment: string;

    beforeEach(async function () {
        [owner, otherAccount] = await ethers.getSigners();

        // Deploy MockEntryPoint
        const EntryPointFactory = await ethers.getContractFactory("MockEntryPoint");
        entryPoint = await EntryPointFactory.deploy();

        // Deploy MockZkIdentityRegistry
        const ZkRegistryFactory = await ethers.getContractFactory("MockZkIdentityRegistry");
        zkRegistry = await ZkRegistryFactory.deploy();

        // Deploy ILIFSmartAccountZk
        const AccountFactory = await ethers.getContractFactory("ILIFSmartAccountZk");
        account = await AccountFactory.deploy(
            await entryPoint.getAddress(),
            owner.address,
            await zkRegistry.getAddress()
        );

        // Fund the account
        await owner.sendTransaction({
            to: await account.getAddress(),
            value: ethers.parseEther("1.0")
        });

        // Create a mock identity commitment
        identityCommitment = ethers.keccak256(ethers.toUtf8Bytes("test-identity-commitment"));
    });

    describe("zkSync Identity Management", function () {
        it("Should link a zkSync identity", async function () {
            const proof = ethers.toUtf8Bytes("mock-zk-proof");

            await expect(account.connect(owner).linkZkIdentity(identityCommitment, proof))
                .to.emit(account, "IdentityVerified")
                .withArgs(identityCommitment, await account.getAddress());

            expect(await account.linkedIdentities(identityCommitment)).to.be.true;
        });

        it("Should revoke a linked zkSync identity", async function () {
            const proof = ethers.toUtf8Bytes("mock-zk-proof");

            // Link first
            await account.connect(owner).linkZkIdentity(identityCommitment, proof);
            expect(await account.linkedIdentities(identityCommitment)).to.be.true;

            // Revoke
            await account.connect(owner).revokeZkIdentity(identityCommitment);
            expect(await account.linkedIdentities(identityCommitment)).to.be.false;
        });

        it("Should reject linking from non-owner", async function () {
            const proof = ethers.toUtf8Bytes("mock-zk-proof");

            await expect(
                account.connect(otherAccount).linkZkIdentity(identityCommitment, proof)
            ).to.be.revertedWith("Only owner");
        });

        it("Should reject revoking non-linked identity", async function () {
            await expect(
                account.connect(owner).revokeZkIdentity(identityCommitment)
            ).to.be.revertedWith("ILIFZk: Identity not linked to this account");
        });
    });

    describe("Execute with zkSync Identity", function () {
        beforeEach(async function () {
            // Link identity for tests
            const proof = ethers.toUtf8Bytes("mock-zk-proof");
            await account.connect(owner).linkZkIdentity(identityCommitment, proof);
        });

        it("Should execute transaction with valid zkSync identity", async function () {
            const to = otherAccount.address;
            const value = ethers.parseEther("0.1");
            const data = "0x";
            const expiration = Math.floor(Date.now() / 1000) + 3600;
            const nonce = ethers.keccak256(ethers.toUtf8Bytes("nonce-1"));
            const identityProof = ethers.toUtf8Bytes("valid-identity-proof");

            // Create intent hash
            const abiCoder = ethers.AbiCoder.defaultAbiCoder();
            const dataHash = ethers.keccak256(data);
            const encoded = abiCoder.encode(
                ['address', 'uint256', 'bytes32', 'uint256', 'bytes32', 'bytes32'],
                [to, value, dataHash, expiration, identityCommitment, nonce]
            );
            const intentHash = ethers.keccak256(encoded);

            // Sign the intent
            const signature = await owner.signMessage(ethers.getBytes(intentHash));

            const initialBalance = await ethers.provider.getBalance(to);

            // Execute via EntryPoint mock
            const tx = await entryPoint.callExecuteWithZkIdentity(
                await account.getAddress(),
                to,
                value,
                data,
                signature,
                expiration,
                identityCommitment,
                identityProof,
                nonce
            );

            await expect(tx)
                .to.emit(account, "IntentExecuted")
                .withArgs(intentHash);

            // Verify balance changed
            const finalBalance = await ethers.provider.getBalance(to);
            expect(finalBalance - initialBalance).to.equal(value);
        });

        it("Should prevent replay attacks", async function () {
            const to = otherAccount.address;
            const value = ethers.parseEther("0.05");
            const data = "0x";
            const expiration = Math.floor(Date.now() / 1000) + 3600;
            const nonce = ethers.keccak256(ethers.toUtf8Bytes("nonce-2"));
            const identityProof = ethers.toUtf8Bytes("valid-identity-proof");

            const abiCoder = ethers.AbiCoder.defaultAbiCoder();
            const dataHash = ethers.keccak256(data);
            const encoded = abiCoder.encode(
                ['address', 'uint256', 'bytes32', 'uint256', 'bytes32', 'bytes32'],
                [to, value, dataHash, expiration, identityCommitment, nonce]
            );
            const intentHash = ethers.keccak256(encoded);
            const signature = await owner.signMessage(ethers.getBytes(intentHash));

            // First execution - should succeed
            await entryPoint.callExecuteWithZkIdentity(
                await account.getAddress(),
                to,
                value,
                data,
                signature,
                expiration,
                identityCommitment,
                identityProof,
                nonce
            );

            // Second execution with same nonce - should fail
            await expect(
                entryPoint.callExecuteWithZkIdentity(
                    await account.getAddress(),
                    to,
                    value,
                    data,
                    signature,
                    expiration,
                    identityCommitment,
                    identityProof,
                    nonce
                )
            ).to.be.revertedWith("ILIFZk: Intent already executed");
        });

        it("Should reject expired intent", async function () {
            const to = otherAccount.address;
            const value = ethers.parseEther("0.1");
            const data = "0x";
            const expiration = Math.floor(Date.now() / 1000) - 100; // Expired
            const nonce = ethers.keccak256(ethers.toUtf8Bytes("nonce-3"));
            const identityProof = ethers.toUtf8Bytes("valid-identity-proof");

            const abiCoder = ethers.AbiCoder.defaultAbiCoder();
            const dataHash = ethers.keccak256(data);
            const encoded = abiCoder.encode(
                ['address', 'uint256', 'bytes32', 'uint256', 'bytes32', 'bytes32'],
                [to, value, dataHash, expiration, identityCommitment, nonce]
            );
            const intentHash = ethers.keccak256(encoded);
            const signature = await owner.signMessage(ethers.getBytes(intentHash));

            await expect(
                entryPoint.callExecuteWithZkIdentity(
                    await account.getAddress(),
                    to,
                    value,
                    data,
                    signature,
                    expiration,
                    identityCommitment,
                    identityProof,
                    nonce
                )
            ).to.be.revertedWith("ILIFZk: Intent expired");
        });

        it("Should reject with unlinked identity", async function () {
            const unlinkedIdentity = ethers.keccak256(ethers.toUtf8Bytes("unlinked-identity"));
            const to = otherAccount.address;
            const value = ethers.parseEther("0.1");
            const data = "0x";
            const expiration = Math.floor(Date.now() / 1000) + 3600;
            const nonce = ethers.keccak256(ethers.toUtf8Bytes("nonce-4"));
            const identityProof = ethers.toUtf8Bytes("valid-identity-proof");

            const abiCoder = ethers.AbiCoder.defaultAbiCoder();
            const dataHash = ethers.keccak256(data);
            const encoded = abiCoder.encode(
                ['address', 'uint256', 'bytes32', 'uint256', 'bytes32', 'bytes32'],
                [to, value, dataHash, expiration, unlinkedIdentity, nonce]
            );
            const intentHash = ethers.keccak256(encoded);
            const signature = await owner.signMessage(ethers.getBytes(intentHash));

            await expect(
                entryPoint.callExecuteWithZkIdentity(
                    await account.getAddress(),
                    to,
                    value,
                    data,
                    signature,
                    expiration,
                    unlinkedIdentity,
                    identityProof,
                    nonce
                )
            ).to.be.revertedWith("ILIFZk: Identity not linked");
        });
    });

    describe("Batch Execute with zkSync Identity", function () {
        beforeEach(async function () {
            const proof = ethers.toUtf8Bytes("mock-zk-proof");
            await account.connect(owner).linkZkIdentity(identityCommitment, proof);
        });

        it("Should batch execute multiple transactions", async function () {
            const targets = [otherAccount.address, otherAccount.address];
            const values = [ethers.parseEther("0.05"), ethers.parseEther("0.1")];
            const dataArray = ["0x", "0x"];
            const expiration = Math.floor(Date.now() / 1000) + 3600;
            const nonce = ethers.keccak256(ethers.toUtf8Bytes("batch-nonce-1"));

            const dataHashes = dataArray.map(d => ethers.keccak256(d));
            const abiCoder = ethers.AbiCoder.defaultAbiCoder();
            const encoded = abiCoder.encode(
                ['address[]', 'uint256[]', 'bytes32[]', 'uint256', 'bytes32', 'bytes32'],
                [targets, values, dataHashes, expiration, identityCommitment, nonce]
            );
            const intentHash = ethers.keccak256(encoded);
            const signature = await owner.signMessage(ethers.getBytes(intentHash));

            const initialBalance = await ethers.provider.getBalance(otherAccount.address);

            await entryPoint.callBatchExecuteWithZkIdentity(
                await account.getAddress(),
                targets,
                values,
                dataArray,
                signature,
                expiration,
                identityCommitment,
                nonce
            );

            const finalBalance = await ethers.provider.getBalance(otherAccount.address);
            const expectedIncrease = ethers.parseEther("0.15"); // 0.05 + 0.1
            expect(finalBalance - initialBalance).to.equal(expectedIncrease);
        });

        it("Should reject batch with mismatched array lengths", async function () {
            const targets = [otherAccount.address, otherAccount.address];
            const values = [ethers.parseEther("0.05")]; // Mismatch
            const dataArray = ["0x", "0x"];
            const expiration = Math.floor(Date.now() / 1000) + 3600;
            const nonce = ethers.keccak256(ethers.toUtf8Bytes("batch-nonce-2"));

            // This would fail before signature verification
            await expect(
                entryPoint.callBatchExecuteWithZkIdentity(
                    await account.getAddress(),
                    targets,
                    values,
                    dataArray,
                    "0x00",
                    expiration,
                    identityCommitment,
                    nonce
                )
            ).to.be.revertedWith("ILIFZk: Array length mismatch");
        });
    });
});
