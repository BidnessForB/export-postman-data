/**
 * Script to retrieve all Postman collections and environments and save to a single JSON file
 * 
 * Usage:
 * 1. Set your Postman API key as an environment variable:
 *    export POSTMAN_API_KEY="your-api-key-here"
 * 2. Run the script:
 *    node export-content/export-consolidated.js [output-directory]
 *    
 *    If output-directory is not specified, ./postman-export will be used
 *    If output-directory is specified, a consolidated file will be created at [output-directory]/postman-export.json
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Process command line arguments
const args = process.argv.slice(2);
const defaultOutputDir = path.join(path.dirname(__dirname), 'postman-export');
const outputDir = args[0] ? path.resolve(args[0]) : defaultOutputDir;
const outputFilePath = path.join(outputDir, 'postman-export.json');

// Configuration
const apiKey = process.env.POSTMAN_API_KEY;

// Consolidated data structure
const consolidatedData = {
  collections: [],
  environments: []
};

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
console.log(`Consolidated output will be saved to: ${outputFilePath}`);

// Postman API base URL
const postmanApiUrl = 'https://api.getpostman.com';

/**
 * Get all collections from Postman
 */
async function getAllCollections() {
  try {
    console.log('Fetching all Postman collections...');
    
    const response = await axios.get(`${postmanApiUrl}/collections`, {
      headers: {
        'X-API-Key': apiKey,
      },
    });
    
    const collections = response.data.collections;
    console.log(`Found ${collections.length} collections.`);
    
    // Download each collection's details
    for (const collection of collections) {
      const collectionData = await getCollectionDetails(collection.uid, collection.name);
      if (collectionData) {
        consolidatedData.collections.push(collectionData);
      }
    }
    
    console.log('All collections have been successfully processed.');
    return collections.length;
  } catch (error) {
    console.error('Error fetching collections:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    return 0;
  }
}

/**
 * Get details of a specific collection
 * @param {string} collectionId - The UID of the collection
 * @param {string} collectionName - The name of the collection
 * @returns {object|null} The collection data or null if there was an error
 */
async function getCollectionDetails(collectionId, collectionName) {
  try {
    console.log(`Fetching details for collection: ${collectionName}`);
    
    const response = await axios.get(`${postmanApiUrl}/collections/${collectionId}`, {
      headers: {
        'X-API-Key': apiKey,
      },
    });
    
    console.log(`Collection "${collectionName}" fetched successfully.`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching collection ${collectionName}:`, error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    return null;
  }
}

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
    
    // Download each environment's details
    for (const environment of environments) {
      const environmentData = await getEnvironmentDetails(environment.uid, environment.name);
      if (environmentData) {
        consolidatedData.environments.push(environmentData);
      }
    }
    
    console.log('All environments have been successfully processed.');
    return environments.length;
  } catch (error) {
    console.error('Error fetching environments:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    return 0;
  }
}

/**
 * Get details of a specific environment
 * @param {string} environmentId - The UID of the environment
 * @param {string} environmentName - The name of the environment
 * @returns {object|null} The environment data or null if there was an error
 */
async function getEnvironmentDetails(environmentId, environmentName) {
  try {
    console.log(`Fetching details for environment: ${environmentName}`);
    
    const response = await axios.get(`${postmanApiUrl}/environments/${environmentId}`, {
      headers: {
        'X-API-Key': apiKey,
      },
    });
    
    console.log(`Environment "${environmentName}" fetched successfully.`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching environment ${environmentName}:`, error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    return null;
  }
}

/**
 * Save the consolidated data to a single JSON file
 */
function saveConsolidatedData() {
  try {
    fs.writeFileSync(
      outputFilePath,
      JSON.stringify(consolidatedData, null, 2)
    );
    console.log(`\nConsolidated export saved to: ${outputFilePath}`);
    
    // Print file size information
    const stats = fs.statSync(outputFilePath);
    const fileSizeMB = stats.size / (1024 * 1024);
    console.log(`File size: ${fileSizeMB.toFixed(2)} MB`);
  } catch (error) {
    console.error('Error saving consolidated data:', error.message);
  }
}

// Execute the main function
async function exportConsolidated() {
  console.log('Starting consolidated Postman export...');
  
  const collectionsCount = await getAllCollections();
  const environmentsCount = await getAllEnvironments();
  
  // Save all data to a single file
  saveConsolidatedData();
  
  console.log('\nExport Summary:');
  console.log(`- Collections exported: ${collectionsCount}`);
  console.log(`- Environments exported: ${environmentsCount}`);
  console.log(`- Total items exported: ${collectionsCount + environmentsCount}`);
  console.log('\nConsolidated export completed successfully!');
}

exportConsolidated().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});
