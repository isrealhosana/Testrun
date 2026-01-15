import { expect } from "chai";
import { ethers } from "hardhat";
import { ILIFSmartAccount, MockEntryPoint } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("ILIFSmartAccount", function () {
    let entryPoint: MockEntryPoint;
    let account: ILIFSmartAccount;
    let owner: SignerWithAddress;
    let otherAccount: SignerWithAddress;

    beforeEach(async function () {
        [owner, otherAccount] = await ethers.getSigners();

        const EntryPointFactory = await ethers.getContractFactory("MockEntryPoint");
        entryPoint = await EntryPointFactory.deploy();

        const AccountFactory = await ethers.getContractFactory("ILIFSmartAccount");
        account = await AccountFactory.deploy(await entryPoint.getAddress(), owner.address);

        // Fund the account
        await owner.sendTransaction({
            to: await account.getAddress(),
            value: ethers.parseEther("1.0")
        });
    });

    it("Should execute a transaction with a valid intent", async function () {
        const to = otherAccount.address;
        const value = ethers.parseEther("0.1");
        const data = "0x";
        const expiration = Math.floor(Date.now() / 1000) + 3600;

        // 1. Create the Intent Hash (Client side)
        // Matches logic in contract: keccak256(abi.encode(to, value, keccak256(data), intentExpiration))
        const abiCoder = ethers.AbiCoder.defaultAbiCoder();
        const dataHash = ethers.keccak256(data);
        const encoded = abiCoder.encode(
            ['address', 'uint256', 'bytes32', 'uint256'],
            [to, value, dataHash, expiration]
        );
        const intentHash = ethers.keccak256(encoded);

        // 2. Sign the Intent (Owner)
        const signature = await owner.signMessage(ethers.getBytes(intentHash));

        // 3. Execute via EntryPoint (simulating a UserOp calling the account)
        // In our MockEntryPoint, we just call callExecute -> account.executeWithIntent
        await expect(
            entryPoint.callExecute(
                await account.getAddress(),
                to,
                value,
                data,
                signature,
                expiration
            )
        ).to.emit(account, "IntentExecuted").withArgs(intentHash);

        // Verify balance change
        expect(await ethers.provider.getBalance(to)).to.equal(ethers.parseEther("10000.1")); // default 10000 + 0.1
    });

    it("Should reject if intent is expired", async function () {
        const to = otherAccount.address;
        const value = ethers.parseEther("0.1");
        const data = "0x";
        const expiration = Math.floor(Date.now() / 1000) - 100; // Expired

        const abiCoder = ethers.AbiCoder.defaultAbiCoder();
        const dataHash = ethers.keccak256(data);
        const encoded = abiCoder.encode(
            ['address', 'uint256', 'bytes32', 'uint256'],
            [to, value, dataHash, expiration]
        );
        const intentHash = ethers.keccak256(encoded);
        const signature = await owner.signMessage(ethers.getBytes(intentHash));

        await expect(
            entryPoint.callExecute(
                await account.getAddress(),
                to,
                value,
                data,
                signature,
                expiration
            )
        ).to.be.revertedWith("ILIF: Intent expired");
    });

    it("Should reject if parameter mismatch (e.g. amount too high)", async function () {
        const to = otherAccount.address;
        const value = ethers.parseEther("0.1"); // Intent says 0.1
        const wrongValue = ethers.parseEther("0.2"); // Tx tries to send 0.2
        const data = "0x";
        const expiration = Math.floor(Date.now() / 1000) + 3600;

        const abiCoder = ethers.AbiCoder.defaultAbiCoder();
        const dataHash = ethers.keccak256(data);
        const encoded = abiCoder.encode(
            ['address', 'uint256', 'bytes32', 'uint256'],
            [to, value, dataHash, expiration]
        );
        const intentHash = ethers.keccak256(encoded);
        const signature = await owner.signMessage(ethers.getBytes(intentHash));

        // Executing with wrongValue
        await expect(
            entryPoint.callExecute(
                await account.getAddress(),
                to,
                wrongValue, // <--- Mismatch
                data,
                signature,
                expiration
            )
        ).to.be.revertedWith("ILIF: Invalid intent signature");
        // Reverts with signature invalid because the contract reconstructs hash with wrongValue, 
        // which doesn't match the signed hash.
    });

    it("Should reject if signature is invalid", async function () {
        const to = otherAccount.address;
        const value = ethers.parseEther("0.1");
        const data = "0x";
        const expiration = Math.floor(Date.now() / 1000) + 3600;

        const abiCoder = ethers.AbiCoder.defaultAbiCoder();
        const dataHash = ethers.keccak256(data);
        const encoded = abiCoder.encode(
            ['address', 'uint256', 'bytes32', 'uint256'],
            [to, value, dataHash, expiration]
        );
        const intentHash = ethers.keccak256(encoded);

        // Sign with wrong account
        const signature = await otherAccount.signMessage(ethers.getBytes(intentHash));

        await expect(
            entryPoint.callExecute(
                await account.getAddress(),
                to,
                value,
                data,
                signature,
                expiration
            )
        ).to.be.revertedWith("ILIF: Invalid intent signature");
    });
});
