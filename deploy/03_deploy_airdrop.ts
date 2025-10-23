import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import proofs from "../scripts/proofs.json";

const deployAirdrop: DeployFunction = async (hre: HardhatRuntimeEnvironment) => {
  const { deployments, getNamedAccounts, ethers } = hre;
  const { deploy } = deployments;
  const { deployer } = await getNamedAccounts();

  const tokenAddress = process.env.AIRDROP_TOKEN; // <-- thay bằng token thật
  const merkleRoot = proofs.root;

  console.log("Deploying MerkleAirdrop...");
  const result = await deploy("MerkleAirdrop", {
    from: deployer,
    args: [tokenAddress, merkleRoot],
    log: true,
  });

  console.log("MerkleAirdrop deployed to:", result.address);
};

export default deployAirdrop;
deployAirdrop.tags = ["MerkleAirdrop"];
