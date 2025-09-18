# Postman Workspace Admins Retrieval

This directory contains scripts to retrieve information about Postman workspaces with 'team' visibility and their administrators.

## Scripts

- `get-team-workspaces.js`: Retrieves all Postman workspaces with visibility set to 'team' and generates an HTML report of workspace admins

## Usage

### Prerequisites

- Node.js (v14 or later recommended)
- A Postman API key with read access to your workspaces
- Handlebars (will be installed when you run `npm install`)

### Setup

1. Ensure you're in the project root directory
2. Install dependencies if you haven't already:
   ```
   npm install handlebars
   ```

3. Set your Postman API key as an environment variable:
   ```
   export POSTMAN_API_KEY="your-api-key-here"
   ```

### Retrieving Team Workspaces and Admins

Run the script to fetch all workspaces with 'team' visibility and their admin users:

```
node get-workspace-admins/get-team-workspaces.js [output-directory]
```

If `output-directory` is not specified, data will be saved to `../postman-export/workspaces/`.

## Output

The script will create the following files:

- `team-workspaces.json`: Contains metadata for all workspaces with 'team' visibility
- `workspace-admins-report.json`: Contains workspace details and information about their admin users
- `admin-report.html`: HTML report displaying workspace admins in a formatted table

## Customizing the HTML Report

The HTML report is generated using a Handlebars template. You can customize the appearance by modifying the `report-template.hbs` file in the `get-workspace-admins` directory.
