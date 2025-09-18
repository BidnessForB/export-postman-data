# Postman Workspace Admins Retrieval

This directory contains scripts to retrieve information about Postman workspaces with 'team' visibility and their administrators.

## Scripts

- `get-team-workspaces.js`: Retrieves all Postman workspaces with visibility set to 'team'

## Usage

### Prerequisites

- Node.js (v14 or later recommended)
- A Postman API key with read access to your workspaces

### Setup

1. Ensure you're in the project root directory
2. Install dependencies if you haven't already:
   ```
   npm install
   ```

3. Set your Postman API key as an environment variable:
   ```
   export POSTMAN_API_KEY="your-api-key-here"
   ```

### Retrieving Team Workspaces

Run the script to fetch all workspaces with 'team' visibility:

```
node get-workspace-admins/get-team-workspaces.js [output-directory]
```

If `output-directory` is not specified, data will be saved to `../postman-export/workspaces/`.

## Output

The script will create the following file:

- `team-workspaces.json`: Contains metadata for all workspaces with 'team' visibility

## Next Steps

Future updates will include:
- Retrieving admin users for each team workspace
- Detailed user information for workspace administrators
