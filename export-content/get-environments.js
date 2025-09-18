/**
 * Script to retrieve all Postman environments
 * 
 * Usage:
 * 1. Set your Postman API key as an environment variable:
 *    export POSTMAN_API_KEY="your-api-key-here"
 * 2. Run the script:
 *    node export-content/get-environments.js [output-directory]
 *
 *    If output-directory is not specified, ./postman-export/environments will be used
 *    If output-directory is specified, environments will be saved to [output-directory]/environments
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Process command line arguments
const args = process.argv.slice(2);
const defaultOutputDir = path.join(path.dirname(__dirname), 'postman-export', 'environments');
let outputDir;

// If a custom output directory is provided, append 'environments' to it
if (args[0]) {
  const baseDir = path.resolve(args[0]);
  outputDir = path.join(baseDir, 'environments');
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
 * Get all environments from Postman
 */
async function getAllEnvironments() {
  try {
    console.log('Fetching all Postman environments...');
    
    const response = await axios.get(`${postmanApiUrl}/environments`, {
      headers: {
        'X-API-Key': apiKey,
      },
    });
    
    const environments = response.data.environments;
    
    console.log(`Found ${environments.length} environments.`);
    
    // Save environments metadata
    fs.writeFileSync(
      path.join(outputDir, 'environments-metadata.json'),
      JSON.stringify(environments, null, 2)
    );
    
    console.log('Environments metadata saved to environments-metadata.json');
    
    // Download each environment
    for (const environment of environments) {
      await getEnvironmentDetails(environment.uid, environment.name);
    }
    
    console.log('All environments have been successfully downloaded.');
  } catch (error) {
    console.error('Error fetching environments:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    process.exit(1);
  }
}

/**
 * Get details of a specific environment
 * @param {string} environmentId - The UID of the environment
 * @param {string} environmentName - The name of the environment
 */
async function getEnvironmentDetails(environmentId, environmentName) {
  try {
    console.log(`Fetching details for environment: ${environmentName}`);
    
    const response = await axios.get(`${postmanApiUrl}/environments/${environmentId}`, {
      headers: {
        'X-API-Key': apiKey,
      },
    });
    
    // Sanitize environment name for file system
    const sanitizedName = environmentName.replace(/[/\\?%*:|"<>]/g, '_');
    
    // Save environment details to file
    fs.writeFileSync(
      path.join(outputDir, `${sanitizedName}.json`),
      JSON.stringify(response.data, null, 2)
    );
    
    console.log(`Environment "${environmentName}" saved successfully.`);
  } catch (error) {
    console.error(`Error fetching environment ${environmentName}:`, error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

// Execute the main function
getAllEnvironments().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});
