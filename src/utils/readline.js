import readline from "readline/promises";

// Create a readline interface for reading input from the command line (user input)
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

export default rl;
