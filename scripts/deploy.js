const hre = require("hardhat");

async function main() {
  console.log("Deploying Voting contract...");

  const Voting = await hre.ethers.getContractFactory("Voting");
  const voting = await Voting.deploy();

  await voting.waitForDeployment();

  const address = await voting.getAddress();
  console.log("Voting contract deployed to:", address);

  // Add some initial candidates for testing
  console.log("\nAdding initial candidates...");
  
  await voting.addCandidate("Alice");
  console.log("Added candidate: Alice");
  
  await voting.addCandidate("Bob");
  console.log("Added candidate: Bob");
  
  await voting.addCandidate("Charlie");
  console.log("Added candidate: Charlie");

  console.log("\nDeployment complete!");
  console.log("Contract address:", address);
  console.log("\nSave this address for your frontend configuration.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
