/**
 * Script to retrieve all Postman workspaces with visibility 'team'
 * 
 * Usage:
 * 1. Set your Postman API key as an environment variable:
 *    export POSTMAN_API_KEY="your-api-key-here"
 * 2. Run the script:
 *    node get-workspace-admins/get-team-workspaces.js [output-directory]
 *    
 *    If output-directory is not specified, ../postman-export/workspaces will be used
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Process command line arguments
const args = process.argv.slice(2);
const defaultOutputDir = path.join(path.dirname(__dirname), 'postman-export', 'workspaces');
let outputDir;

// If a custom output directory is provided, append 'workspaces' to it
if (args[0]) {
  const baseDir = path.resolve(args[0]);
  outputDir = path.join(baseDir, 'workspaces');
} else {
  outputDir = defaultOutputDir;
}

// Configuration
const apiKey = process.env.POSTMAN_API_KEY;

// Ensure the API key is provided
if (!apiKey) {
  console.error('Error: Postman API key is required. Set the POSTMAN_API_KEY environment variable.');
  console.error('Example: export POSTMAN_API_KEY="your-api-key-here"');
  process.exit(1);
}

// Create output directory if it doesn't exist
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
  console.log(`Created output directory: ${outputDir}`);
} else {
  console.log(`Using output directory: ${outputDir}`);
}

// Postman API base URL
const postmanApiUrl = 'https://api.getpostman.com';

/**
 * Get all team workspaces from Postman
 */
async function getTeamWorkspaces() {
  try {
    console.log('Fetching Postman workspaces with visibility "team"...');
    
    const response = await axios.get(`${postmanApiUrl}/workspaces`, {
      params: {
        type: 'team' // Filter to only retrieve team workspaces
      },
      headers: {
        'X-API-Key': apiKey,
      },
    });
    
    const workspaces = response.data.workspaces;
    
    console.log(`Found ${workspaces.length} team workspaces.`);
    
    // Save workspaces metadata
    fs.writeFileSync(
      path.join(outputDir, 'team-workspaces.json'),
      JSON.stringify(workspaces, null, 2)
    );
    
    console.log(`Team workspaces data saved to: ${path.join(outputDir, 'team-workspaces.json')}`);
    
    return workspaces;
  } catch (error) {
    console.error('Error fetching team workspaces:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    process.exit(1);
  }
}

// Execute the main function
getTeamWorkspaces().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});
