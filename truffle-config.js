const path = require("path");

module.exports = {
  // This line tells Truffle to build artifacts directly into the React app's folder
  contracts_build_directory: path.join(__dirname, "client/src/artifacts"),

  networks: {
    development: {
      host: "127.0.0.1",
      port: 7545,
      network_id: "1337", // Match any network id
    },
  },

  compilers: {
    solc: {
      // This ensures we use the correct compiler version for your contract
      version: "0.6.12", 
      settings: {
        optimizer: {
          enabled: true,
          runs: 200
        }
      }
    }
  }
};