# Postman Content Exporter

This tool allows you to retrieve all your Postman collections and environments using the Postman API.

## Prerequisites

- Node.js (v14 or later recommended)
- A Postman API key with read access to your collections and environments

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Set your Postman API key as an environment variable:
   ```
   export POSTMAN_API_KEY="your-api-key-here"
   ```

   Or use the setup script:
   ```
   ./setup.sh
   ```

## Usage

Run the scripts to download Postman content:

```
npm run get-collections     # Download all collections
npm run get-environments    # Download all environments
npm run export-all          # Download both collections and environments
npm run export-consolidated # Export everything to a single JSON file
```

Or directly with Node:

```
node get-collections.js
node get-environments.js
node export-all.js
node export-consolidated.js
```

## Output

The scripts will create the following directories and files:

- `collections/`: Contains all your Postman collections
  - `collections-metadata.json`: A summary of all your collections
  - Individual JSON files for each collection, named after the collection

- `environments/`: Contains all your Postman environments
  - `environments-metadata.json`: A summary of all your environments
  - Individual JSON files for each environment, named after the environment

- `export/`: Contains consolidated export files
  - `postman-export.json`: A single JSON file containing all collections and environments in the structure:
    ```json
    {
      "collections": [
        // Collection objects
      ],
      "environments": [
        // Environment objects
      ]
    }
    ```

## How to Get Your Postman API Key

1. Log in to your Postman account
2. Go to your [API Keys page](https://web.postman.co/settings/me/api-keys)
3. Create a new API key with appropriate scopes (at minimum, you need read access to collections and environments)
4. Copy the generated key and use it in this script

## Troubleshooting

- If you encounter permission issues, make sure your API key has the correct scopes
- If you get rate limit errors, the script may need to be modified to include pagination or delays
