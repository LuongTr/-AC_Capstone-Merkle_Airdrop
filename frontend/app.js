const contractAddress = "0x44aB775ba5D9bC7A9bC3FEBD2948223d36Bfe914";
const tokenAddress = "0xE740A7B1a906596309de952e7176Fa05A76c7673";

const abi = [
  {
    inputs: [
      { internalType: "address", name: "_token", type: "address" },
      { internalType: "bytes32", name: "_root", type: "bytes32" },
    ],
    stateMutability: "nonpayable",
    type: "constructor",
  },
  {
    inputs: [],
    name: "owner",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "token",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "merkleRoot",
    outputs: [{ internalType: "bytes32", name: "", type: "bytes32" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "", type: "address" }],
    name: "hasClaimed",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "amount", type: "uint256" },
      { internalType: "bytes32[]", name: "proof", type: "bytes32[]" },
    ],
    name: "claim",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "amount", type: "uint256" }],
    name: "withdrawToken",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
];

let provider, signer, contract, userAddr, ownerAddr, proofsData;

document.getElementById("connectBtn").onclick = connectWallet;
document.getElementById("refreshBtn").onclick = updateContractBalance;
document.getElementById("disconnectBtn")?.addEventListener("click", disconnectWallet);

async function connectWallet() {
  try {
    provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer = await provider.getSigner();
    userAddr = await signer.getAddress();

    contract = new ethers.Contract(contractAddress, abi, signer);
    ownerAddr = await contract.owner();

    document.getElementById("userAddress").textContent = userAddr;
    document.getElementById("connectBtn").style.display = "none";
    document.getElementById("disconnectBtn").style.display = "inline-block";

    if (userAddr.toLowerCase() === ownerAddr.toLowerCase()) {
      document.getElementById("adminPanel").style.display = "block";
      updateContractBalance();
    } else {
      document.getElementById("userPanel").style.display = "block";
      loadProofAndClaim();
    }
  } catch (err) {
    alert("⚠️ Failed to connect wallet!");
  }
}

async function loadProofAndClaim() {
  try {
    proofsData = await fetch("../scripts/proofs.json").then((res) => res.json());
    const userProof = proofsData.proofs.find((p) => p.address.toLowerCase() === userAddr.toLowerCase());

    const claimBtn = document.getElementById("claimBtn");

    if (!userProof) {
      document.getElementById("claimAmount").textContent = "Not eligible";
      document.getElementById("claimStatus").textContent = "❌ Not whitelisted";
      claimBtn.disabled = true;
      return;
    }

    const claimed = await contract.hasClaimed(userAddr);
    document.getElementById("claimAmount").textContent = userProof.amount;
    document.getElementById("claimStatus").textContent = claimed ? "✅ Claimed" : "🟡 Not claimed";
    claimBtn.disabled = claimed;

    claimBtn.onclick = async () => {
      try {
        const tx = await contract.claim(ethers.parseEther(userProof.amount), userProof.proof);
        await tx.wait();
        alert("✅ Claim successful!");
        document.getElementById("claimStatus").textContent = "✅ Claimed";
        claimBtn.disabled = true;
      } catch (err) {
        console.error(err);
        alert("❌ Claim failed!");
      }
    };
  } catch (err) {
    console.error(err);
    alert("Error loading proof data");
  }
}

async function updateContractBalance() {
  try {
    const token = new ethers.Contract(tokenAddress, ["function balanceOf(address) view returns (uint256)"], provider);

    const [contractBal, ownerBal] = await Promise.all([token.balanceOf(contractAddress), token.balanceOf(ownerAddr)]);

    document.getElementById("contractBalance").textContent = ethers.formatEther(contractBal);
    document.getElementById("ownerBalance").textContent = ethers.formatEther(ownerBal);
  } catch (err) {
    console.error("Error updating balances:", err);
  }
}

document.getElementById("withdrawBtn").onclick = async () => {
  try {
    const inputValue = document.getElementById("withdrawAmount").value;
    if (!inputValue || Number(inputValue) <= 0) {
      alert("⚠️ Please enter a valid amount!");
      return;
    }

    const amount = ethers.parseEther(inputValue); // convert MTK → wei
    const tx = await contract.withdrawToken(amount);
    await tx.wait();

    alert(`✅ Withdrawn ${inputValue} MTK successfully!`);
    document.getElementById("withdrawAmount").value = "";
    updateContractBalance();
  } catch (err) {
    console.error(err);
    alert("❌ Withdraw failed. Check console for details.");
  }
};

function disconnectWallet() {
  userAddr = null;
  signer = null;
  contract = null;
  document.getElementById("connectBtn").style.display = "inline-block";
  document.getElementById("disconnectBtn").style.display = "none";
  document.getElementById("userPanel").style.display = "none";
  document.getElementById("adminPanel").style.display = "none";
  document.getElementById("userAddress").textContent = "-";
}
