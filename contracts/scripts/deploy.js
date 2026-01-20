const hre = require("hardhat");
const { ethers } = require("hardhat");

async function main() {
    console.log("🚀 Deploying ILIF Smart Account System...\n");

    const [deployer] = await ethers.getSigners();
    console.log("Deploying with account:", deployer.address);
    console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());
    console.log("");

    // Step 1: Deploy or use existing EntryPoint
    console.log("📝 Step 1: Setting up EntryPoint...");
    const ENTRYPOINT_ADDRESS = "0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789"; // Standard ERC-4337 EntryPoint
    console.log("Using EntryPoint at:", ENTRYPOINT_ADDRESS);
    console.log("");

    // Step 2: Deploy Mock zkIdentity Registry
    console.log("📝 Step 2: Deploying Mock zkIdentity Registry...");
    const MockZkIdentityRegistry = await ethers.getContractFactory("MockZkIdentityRegistry");
    const zkIdentityRegistry = await MockZkIdentityRegistry.deploy();
    await zkIdentityRegistry.waitForDeployment();
    const zkRegistryAddress = await zkIdentityRegistry.getAddress();
    console.log("✅ MockZkIdentityRegistry deployed to:", zkRegistryAddress);
    console.log("");

    // Step 3: Deploy ILIF Smart Account (Base)
    console.log("📝 Step 3: Deploying ILIF Smart Account (Base)...");
    const ILIFSmartAccount = await ethers.getContractFactory("ILIFSmartAccount");
    const ilifAccount = await ILIFSmartAccount.deploy(
        ENTRYPOINT_ADDRESS,
        deployer.address
    );
    await ilifAccount.waitForDeployment();
    const ilifAccountAddress = await ilifAccount.getAddress();
    console.log("✅ ILIFSmartAccount deployed to:", ilifAccountAddress);
    console.log("");

    // Step 4: Deploy ILIF Smart Account with zkSync
    console.log("📝 Step 4: Deploying ILIF Smart Account (zkSync Extended)...");
    const ILIFSmartAccountZk = await ethers.getContractFactory("ILIFSmartAccountZk");
    const ilifAccountZk = await ILIFSmartAccountZk.deploy(
        ENTRYPOINT_ADDRESS,
        deployer.address,
        zkRegistryAddress
    );
    await ilifAccountZk.waitForDeployment();
    const ilifAccountZkAddress = await ilifAccountZk.getAddress();
    console.log("✅ ILIFSmartAccountZk deployed to:", ilifAccountZkAddress);
    console.log("");

    // Summary
    console.log("=".repeat(60));
    console.log("📋 DEPLOYMENT SUMMARY");
    console.log("=".repeat(60));
    console.log("EntryPoint:               ", ENTRYPOINT_ADDRESS);
    console.log("zkIdentity Registry:      ", zkRegistryAddress);
    console.log("ILIF Smart Account:       ", ilifAccountAddress);
    console.log("ILIF Smart Account (Zk):  ", ilifAccountZkAddress);
    console.log("Owner:                    ", deployer.address);
    console.log("=".repeat(60));
    console.log("");

    // Save deployment info
    const deployment = {
        network: hre.network.name,
        entryPoint: ENTRYPOINT_ADDRESS,
        zkIdentityRegistry: zkRegistryAddress,
        ilifSmartAccount: ilifAccountAddress,
        ilifSmartAccountZk: ilifAccountZkAddress,
        owner: deployer.address,
        deployedAt: new Date().toISOString()
    };

    const fs = require("fs");
    const path = require("path");
    const deploymentsDir = path.join(__dirname, "../deployments");

    if (!fs.existsSync(deploymentsDir)) {
        fs.mkdirSync(deploymentsDir);
    }

    fs.writeFileSync(
        path.join(deploymentsDir, `${hre.network.name}.json`),
        JSON.stringify(deployment, null, 2)
    );

    console.log("✅ Deployment info saved to deployments/" + hre.network.name + ".json");
    console.log("");
    console.log("🎉 Deployment complete!");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
