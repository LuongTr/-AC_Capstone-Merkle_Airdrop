import { run } from "hardhat";

async function main() {
  const address = process.env.AIRDROP_ADDRESS as string;
  const token = process.env.AIRDROP_TOKEN as string;
  const root = process.env.MERKLE_ROOT as string;

  await run("verify:verify", {
    address,
    constructorArguments: [token, root],
  });
}

main().catch(console.error);
