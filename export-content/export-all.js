/**
 * Script to retrieve all Postman content (collections and environments)
 * 
 * Usage:
 * 1. Set your Postman API key as an environment variable:
 *    export POSTMAN_API_KEY="your-api-key-here"
 * 2. Run the script:
 *    node export-content/export-all.js [options] [output-directory]
 *    
 *    Options:
 *    --consolidated: Export collections as a single consolidated file
 *    
 *    If output-directory is not specified, ./postman-export will be used
 *    If output-directory is specified, collections and environments will be created as subdirectories
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Process command line arguments
const args = process.argv.slice(2);

// Check for --consolidated flag
let consolidatedMode = false;
const consolidatedIndex = args.indexOf('--consolidated');
if (consolidatedIndex !== -1) {
  consolidatedMode = true;
  // Remove the flag from args so it doesn't interfere with output directory
  args.splice(consolidatedIndex, 1);
}

const defaultBaseDir = path.join(path.dirname(__dirname), 'postman-export');
const baseDir = args[0] ? path.resolve(args[0]) : defaultBaseDir;
const collectionsDir = path.join(baseDir, 'collections');
const environmentsDir = path.join(baseDir, 'environments');

// Configuration
const apiKey = process.env.POSTMAN_API_KEY;

// Ensure the API key is provided
if (!apiKey) {
  console.error('Error: Postman API key is required. Set the POSTMAN_API_KEY environment variable.');
  console.error('Example: export POSTMAN_API_KEY="your-api-key-here"');
  process.exit(1);
}

// Create output directories if they don't exist
if (!fs.existsSync(collectionsDir)) {
  fs.mkdirSync(collectionsDir, { recursive: true });
  console.log(`Created collections directory: ${collectionsDir}`);
} else {
  console.log(`Using collections directory: ${collectionsDir}`);
}

if (!fs.existsSync(environmentsDir)) {
  fs.mkdirSync(environmentsDir, { recursive: true });
  console.log(`Created environments directory: ${environmentsDir}`);
} else {
  console.log(`Using environments directory: ${environmentsDir}`);
}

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
    
    // Save collections metadata
    fs.writeFileSync(
      path.join(collectionsDir, 'collections-metadata.json'),
      JSON.stringify(collections, null, 2)
    );
    
    console.log('Collections metadata saved to collections-metadata.json');
    
    if (consolidatedMode) {
      console.log('Exporting collections in consolidated mode...');
      // Create a consolidated data structure
      const consolidatedData = {
        collections: []
      };
      
      // Download each collection and add to consolidated data
      for (const collection of collections) {
        const collectionData = await getCollectionDetailsForConsolidated(collection.uid, collection.name);
        if (collectionData) {
          consolidatedData.collections.push(collectionData);
        }
      }
      
      // Save consolidated file
      fs.writeFileSync(
        path.join(collectionsDir, 'consolidated-collections.json'),
        JSON.stringify(consolidatedData, null, 2)
      );
      
      console.log('All collections have been successfully downloaded and consolidated.');
    } else {
      // Download each collection as individual file
      for (const collection of collections) {
        await getCollectionDetails(collection.uid, collection.name);
      }
      
      console.log('All collections have been successfully downloaded as individual files.');
    }
    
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
 */
async function getCollectionDetails(collectionId, collectionName) {
  try {
    console.log(`Fetching details for collection: ${collectionName}`);
    
    const response = await axios.get(`${postmanApiUrl}/collections/${collectionId}`, {
      headers: {
        'X-API-Key': apiKey,
      },
    });
    
    // Sanitize collection name for file system
    const sanitizedName = collectionName.replace(/[/\\?%*:|"<>]/g, '_');
    
    // Save collection details to file
    fs.writeFileSync(
      path.join(collectionsDir, `${sanitizedName}.json`),
      JSON.stringify(response.data, null, 2)
    );
    
    console.log(`Collection "${collectionName}" saved successfully.`);
  } catch (error) {
    console.error(`Error fetching collection ${collectionName}:`, error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

/**
 * Get details of a specific collection for consolidated output
 * @param {string} collectionId - The UID of the collection
 * @param {string} collectionName - The name of the collection
 * @returns {Object|null} The collection data or null if error
 */
async function getCollectionDetailsForConsolidated(collectionId, collectionName) {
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
    
    // Save environments metadata
    fs.writeFileSync(
      path.join(environmentsDir, 'environments-metadata.json'),
      JSON.stringify(environments, null, 2)
    );
    
    console.log('Environments metadata saved to environments-metadata.json');
    
    // Download each environment
    for (const environment of environments) {
      await getEnvironmentDetails(environment.uid, environment.name);
    }
    
    console.log('All environments have been successfully downloaded.');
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
      path.join(environmentsDir, `${sanitizedName}.json`),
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
async function exportAll() {
  console.log('Starting Postman content export...');
  
  const collectionsCount = await getAllCollections();
  const environmentsCount = await getAllEnvironments();
  
  console.log('\nExport Summary:');
  console.log(`- Collections exported: ${collectionsCount}`);
  console.log(`- Environments exported: ${environmentsCount}`);
  console.log('\nExport completed successfully!');
}

exportAll().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});
