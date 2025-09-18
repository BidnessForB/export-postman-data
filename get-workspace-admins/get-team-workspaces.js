/**
 * Script to retrieve all Postman workspaces with visibility 'team' and their admin users
 * 
 * Usage:
 * 1. Set your Postman API key as an environment variable:
 *    export POSTMAN_API_KEY="your-api-key-here"
 * 2. Run the script:
 *    node get-workspace-admins/get-team-workspaces.js [output-directory]
 *    
 *    If output-directory is not specified, ../postman-export/workspaces will be used
 * 
 * Output:
 * - team-workspaces.json: Contains all team workspaces metadata
 * - workspace-admins-report.json: Contains workspace IDs, names, types, and admin user details
 * - admin-report.html: HTML report of workspace admins rendered using the Handlebars template
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const handlebars = require('handlebars');
let curReportItem = {};
let adminReport = [];
let finalReport = {};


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

/**
 * Generate a static HTML report from the workspace admins report data
 * @param {string} reportJsonPath - Path to the workspace admins JSON report
 * @param {string} templatePath - Path to the Handlebars template file
 * @param {string} outputPath - Path where the HTML report should be saved
 */
async function generateHtmlReport(reportJsonPath, templatePath, outputPath) {
  try {
    console.log('Generating HTML report...');
    
    // Check if report JSON exists
    if (!fs.existsSync(reportJsonPath)) {
      console.error(`Error: Report JSON file not found at ${reportJsonPath}`);
      return false;
    }
    
    // Check if template exists
    if (!fs.existsSync(templatePath)) {
      console.error(`Error: Template file not found at ${templatePath}`);
      return false;
    }
    
    // Ensure the output directory exists
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
      console.log(`Created output directory: ${outputDir}`);
    }
    
    // Read the template and report data
    const styleTemplate = fs.readFileSync(templatePath, 'utf-8');
    const reportData = JSON.parse(fs.readFileSync(reportJsonPath, 'utf-8'));
    
    // Create a complete HTML template with the styles
    const fullTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Postman Workspace Admins Report</title>
    ${styleTemplate}
</head>
<body>
    <h1>Postman Workspace Admins Report</h1>
    <p>Generated: {{generated_at}}</p>
    
    <table class="tftable">
        <tr>
            <th>Workspace</th>
            <th>Type</th>
            <th>Visibility</th>
            <th>Admin User</th>
            <th>Username</th>
            <th>Email</th>
        </tr>
        {{#each workspaces}}
            {{#each admin_users}}
                <tr>
                    {{#if @index}}
                        <td></td>
                        <td></td>
                        <td></td>
                    {{else}}
                        <td>{{../workspace_name}}</td>
                        <td>{{../workspace_type}}</td>
                        <td>{{../workspace_visibility}}</td>
                    {{/if}}
                    <td>{{user_name}}</td>
                    <td>{{user_username}}</td>
                    <td>{{user_email}}</td>
                </tr>
            {{else}}
                <tr>
                    <td>{{workspace_name}}</td>
                    <td>{{workspace_type}}</td>
                    <td>{{workspace_visibility}}</td>
                    <td colspan="3">No admin users found</td>
                </tr>
            {{/each}}
        {{/each}}
    </table>
</body>
</html>
`;

    // Compile and render the template
    const template = handlebars.compile(fullTemplate);
    const htmlOutput = template(reportData);
    
    // Write the HTML output to the file
    fs.writeFileSync(outputPath, htmlOutput);
    console.log(`HTML report generated successfully: ${outputPath}`);
    
    return true;
  } catch (error) {
    console.error('Error generating HTML report:', error.message);
    return false;
  }
}

/**
 * Get admin users for a specific workspace with detailed user information
 * @param {string} workspaceId - The ID of the workspace to get admins for
 * @returns {Array<Object>} - Array of user info objects with user_id, user_name, user_username, and user_email
 */
async function getWorkspaceAdmins(workspaceId) {
  try {
    console.log(`Fetching admin users for workspace ID: ${workspaceId}...`);
    
    const response = await axios.get(`${postmanApiUrl}/workspaces/${workspaceId}/roles`, {
      headers: {
        'X-API-Key': apiKey,
      },
    });
    
    const roles = response.data.roles;
    
    // Find the Admin role and extract user IDs
    const adminRole = roles.find(role => role.displayName === 'Admin');
    const adminUserIds = adminRole && adminRole.user ? adminRole.user : [];
    
    console.log(`Found ${adminUserIds.length} admin users for workspace ID: ${workspaceId}`);
    
    // Array to store detailed user information
    const adminUsers = [];
    
    // Fetch detailed information for each admin user
    for (const userId of adminUserIds) {
      try {
        console.log(`Fetching details for user ID: ${userId}...`);
        
        const userResponse = await axios.get(`${postmanApiUrl}/users/${userId}`, {
          headers: {
            'X-API-Key': apiKey,
          },
        });
        
        const userData = userResponse.data;
        
        // Create user info object with required properties
        const userInfo = {
          user_id: userData.id,
          user_name: userData.name,
          user_username: userData.username,
          user_email: userData.email
        };
        
        adminUsers.push(userInfo);
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (userError) {
        console.error(`Error fetching details for user ID ${userId}:`, userError.message);
        if (userError.response) {
          console.error('Response status:', userError.response.status);
          console.error('Response data:', userError.response.data);
        }
        
        // Add partial user info with just the ID if we couldn't get full details
        adminUsers.push({
          user_id: userId,
          user_name: 'Unknown',
          user_username: 'Unknown',
          user_email: 'Unknown'
        });
      }
    }
    
    console.log(`Retrieved details for ${adminUsers.length} admin users for workspace ID: ${workspaceId}`);
    
    return adminUsers;
  } catch (error) {
    console.error(`Error fetching admin users for workspace ID ${workspaceId}:`, error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    return [];
  }
}

/**
 * Main function to get all team workspaces and their admins
 */
async function main() {
  try {
    // Get all team workspaces
    const workspaces = await getTeamWorkspaces();
    
    // Save workspaces to file
    const workspacesFilePath = path.join(outputDir, 'team-workspaces.json');
    fs.writeFileSync(workspacesFilePath, JSON.stringify(workspaces, null, 2));
    console.log(`Saved team workspaces to: ${workspacesFilePath}`);
    
    // Get admin users for each workspace
    console.log('\nRetrieving admin users for each workspace...');
    const workspacesWithAdmins = [];
    
    for (const workspace of workspaces) {
        curReportItem = {};
        curReportItem.workspace_id = workspace.id;
        curReportItem.workspace_name = workspace.name;
        curReportItem.workspace_type = workspace.type;
        curReportItem.workspace_visibility = workspace.visibility;
        curReportItem.admin_user_ids = [];  
        curReportItem.admin_users = [];
        
        // Get detailed admin user information
        const adminUsers = await getWorkspaceAdmins(workspace.id);
        curReportItem.admin_users = adminUsers;
        // Extract just the user IDs for backward compatibility
        
        // Add to the admin report
        adminReport.push(curReportItem);
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    // Create final report structure
    finalReport.workspaces = adminReport;
    finalReport.generated_at = new Date().toISOString();
    
    // Save admin report to file
    const adminsFilePath = path.join(outputDir, 'workspace-admins-report.json');
    fs.writeFileSync(adminsFilePath, JSON.stringify(finalReport, null, 2));
    console.log(`\nSaved workspace admin report to: ${adminsFilePath}`);
    
    // Generate HTML report
    const templatePath = path.join(__dirname, 'report-template.hbs');
    const htmlOutputPath = path.join(outputDir, 'admin-report.html');
    await generateHtmlReport(adminsFilePath, templatePath, htmlOutputPath);
    
  } catch (error) {
    console.error('Error in main execution:', error);
    process.exit(1);
  }
}

// Execute the main function
main().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});
