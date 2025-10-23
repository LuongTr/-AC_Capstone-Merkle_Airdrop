import { ethers } from "hardhat";
import * as dotenv from "dotenv";
dotenv.config();

async function main() {
  // ====== Đọc giá trị từ file .env ======
  const tokenAddress = process.env.AIRDROP_TOKEN;
  const merkleRoot = process.env.MERKLE_ROOT;

  if (!tokenAddress || !merkleRoot) {
    throw new Error("⚠️ Missing AIRDROP_TOKEN or MERKLE_ROOT in .env");
  }

  console.log("🚀 Deploying MerkleAirdrop...");
  console.log("Token address:", tokenAddress);
  console.log("Merkle Root:", merkleRoot);

  // ====== Lấy deployer từ Hardhat ======
  const [deployer] = await ethers.getSigners();
  console.log("Deployer address:", deployer.address);

  // ====== Deploy contract ======
  const Airdrop = await ethers.getContractFactory("MerkleAirdrop");
  const airdrop = await Airdrop.deploy(tokenAddress, merkleRoot);
  await airdrop.waitForDeployment();

  const deployedAddress = await airdrop.getAddress();
  console.log("✅ MerkleAirdrop deployed at:", deployedAddress);

  // ====== Gợi ý verify contract ======
  console.log("\n👉 Verify command:");
  console.log(
    `npx hardhat verify --network sepolia ${deployedAddress} ${tokenAddress} ${merkleRoot}`
  );
}

main().catch((error) => {
  console.error("❌ Deploy failed:", error);
  process.exitCode = 1;
});
