/**
 * Script to retrieve all Postman collections
 * 
 * Usage:
 * 1. Set your Postman API key as an environment variable:
 *    export POSTMAN_API_KEY="your-api-key-here"
 * 2. Run the script:
 *    node export-content/get-collections.js [output-directory] [--consolidated]
 *    
 *    If output-directory is not specified, ./postman-export/collections will be used
 *    If output-directory is specified, collections will be saved to [output-directory]/collections
 *    
 *    Options:
 *    --consolidated: Save all collections to a single JSON file instead of individual files (default: false)
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Process command line arguments
const args = process.argv.slice(2);
const defaultOutputDir = path.join(path.dirname(__dirname), 'postman-export', 'collections');
let outputDir;
let consolidatedMode = false;

// Check for --consolidated flag
const consolidatedIndex = args.indexOf('--consolidated');
if (consolidatedIndex !== -1) {
  consolidatedMode = true;
  // Remove the flag from args so it doesn't interfere with output directory
  args.splice(consolidatedIndex, 1);
}

// If a custom output directory is provided, append 'collections' to it
if (args[0]) {
  const baseDir = path.resolve(args[0]);
  outputDir = path.join(baseDir, 'collections');
} else {
  outputDir = defaultOutputDir;
}

// Set the consolidated output file path
const consolidatedFilePath = path.join(outputDir, 'all-collections.json');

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

// Log the mode
if (consolidatedMode) {
  console.log(`Running in consolidated mode. All collections will be saved to: ${consolidatedFilePath}`);
} else {
  console.log(`Running in individual files mode. Each collection will be saved as a separate file.`);
}

// Postman API base URL
const postmanApiUrl = 'https://api.getpostman.com';

// Data structure for consolidated mode
const consolidatedData = {
  collections: []
};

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
    /*
    fs.writeFileSync(
      path.join(outputDir, 'collections-metadata.json'),
      JSON.stringify(collections, null, 2)
    );
    
    
    console.log('Collections metadata saved to collections-metadata.json');
    */
    if (consolidatedMode) {
      // In consolidated mode, fetch all collections and save as a single file
      for (const collection of collections) {
        const collectionData = await getCollectionDetailsForConsolidated(collection.uid, collection.name);
        if (collectionData) {
          consolidatedData.collections.push(collectionData);
        }
      }
      
      // Save consolidated data
      fs.writeFileSync(
        consolidatedFilePath,
        JSON.stringify(consolidatedData, null, 2)
      );
      
      // Print file size information
      const stats = fs.statSync(consolidatedFilePath);
      const fileSizeMB = stats.size / (1024 * 1024);
      
      console.log(`All collections have been successfully saved to: ${consolidatedFilePath}`);
      console.log(`File size: ${fileSizeMB.toFixed(2)} MB`);
    } else {
      // In individual files mode, save each collection to a separate file
      for (const collection of collections) {
        await getCollectionDetails(collection.uid, collection.name);
      }
      
      console.log('All collections have been successfully downloaded as individual files.');
    }
  } catch (error) {
    console.error('Error fetching collections:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    process.exit(1);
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
    
    // Sanitize collection name for file system (replace spaces and special characters with underscores)
    const sanitizedName = collectionName.replace(/[/\\?%*:|"<>\s]/g, '_');
    
    // Save collection details to file
    fs.writeFileSync(
      path.join(outputDir, `${sanitizedName}.json`),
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
 * @returns {object|null} The collection data or null if there was an error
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

// Execute the main function
getAllCollections().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});
