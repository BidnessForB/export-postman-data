# Postman Workspace Admins Retrieval

This directory contains scripts to retrieve information about Postman workspaces with 'team' visibility and their administrators.

## Scripts

- `get-team-workspaces.js`: Retrieves all Postman workspaces with visibility set to 'team' and generates an HTML report of workspace admins
- `run-admin-report.sh`: Interactive shell script to run the workspace admins report with user-friendly prompts
- `report-template.hbs`: Handlebars template for generating the HTML report

## Usage

### Prerequisites

- Node.js (v14 or later recommended)
- A Postman API key with read access to your workspaces
- Handlebars (will be installed automatically by the shell script if needed)

### Setup

1. Ensure you're in the project root directory
2. Install dependencies if you haven't already:
   ```
   npm install
   ```

3. Make the shell script executable:
   ```
   chmod +x get-workspace-admins/run-admin-report.sh
   ```

### Running the Interactive Shell Script (Recommended)

The easiest way to generate the workspace admins report is to use the interactive shell script:

```
./get-workspace-admins/run-admin-report.sh
```

This script will:
1. Check if you have Node.js installed
2. Prompt you to set your Postman API key if not already set
3. Allow you to specify a custom output directory
4. Run the report generation script
5. Offer to open the HTML report in your default browser

### Running the Node.js Script Directly

Alternatively, you can run the Node.js script directly:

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
