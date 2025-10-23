import { ethers } from "hardhat";
import * as dotenv from "dotenv";
dotenv.config();

async function main() {
  const tokenAddress = process.env.AIRDROP_TOKEN;
  const airdropAddress = process.env.AIRDROP_ADDRESS;

  if (!tokenAddress || !airdropAddress) {
    throw new Error("⚠️ Missing AIRDROP_TOKEN or AIRDROP_ADDRESS in .env");
  }

  const [deployer] = await ethers.getSigners();

  console.log("Deployer:", deployer.address);
  console.log("Token:", tokenAddress);
  console.log("Airdrop:", airdropAddress);

  // Lấy contract ERC20
  const token = await ethers.getContractAt("IERC20", tokenAddress, deployer);

  // Gửi token sang contract Airdrop
  const amount = ethers.parseEther("1000"); // 1000 token
  console.log(`🚀 Transferring ${ethers.formatEther(amount)} tokens to Airdrop...`);

  const tx = await token.transfer(airdropAddress, amount);
  await tx.wait();

  console.log("✅ Transfer completed!");
}

main().catch((error) => {
  console.error("❌ Transfer failed:", error);
  process.exitCode = 1;
});
