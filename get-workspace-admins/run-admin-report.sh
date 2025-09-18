#!/bin/bash

# Colors for better readability
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Default output directory
DEFAULT_OUTPUT_DIR="../postman-export/workspaces"

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
# Get the parent directory (project root)
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Display a welcome message
echo -e "${GREEN}=================================${NC}"
echo -e "${GREEN}Postman Workspace Admins Report${NC}"
echo -e "${GREEN}=================================${NC}"

# Function to check if the API key is set
check_api_key() {
  if [ -z "$POSTMAN_API_KEY" ]; then
    echo -e "${YELLOW}Warning: POSTMAN_API_KEY environment variable is not set.${NC}"
    echo -e "Would you like to set it now? (y/n)"
    read -r set_api_key
    
    if [[ "$set_api_key" == "y" || "$set_api_key" == "Y" ]]; then
      echo -e "Enter your Postman API key:"
      read -r api_key
      export POSTMAN_API_KEY="$api_key"
      echo -e "${GREEN}API key set for this session.${NC}"
      
      echo -e "Would you like to save this API key to your shell profile? (y/n)"
      read -r save_api_key
      
      if [[ "$save_api_key" == "y" || "$save_api_key" == "Y" ]]; then
        if [[ "$SHELL" == *"zsh"* ]]; then
          PROFILE_FILE="$HOME/.zshrc"
        elif [[ "$SHELL" == *"bash"* ]]; then
          if [[ "$OSTYPE" == "darwin"* ]]; then
            PROFILE_FILE="$HOME/.bash_profile"
          else
            PROFILE_FILE="$HOME/.bashrc"
          fi
        else
          echo -e "${YELLOW}Could not determine your shell profile. API key will not be saved.${NC}"
          return
        fi
        
        echo "" >> "$PROFILE_FILE"
        echo "# Postman API Key" >> "$PROFILE_FILE"
        echo "export POSTMAN_API_KEY=\"$api_key\"" >> "$PROFILE_FILE"
        echo -e "${GREEN}API key saved to $PROFILE_FILE${NC}"
      fi
    else
      echo -e "${YELLOW}You'll need to set the POSTMAN_API_KEY environment variable to use this script.${NC}"
      exit 1
    fi
  fi
}

# Function to get output directory
get_output_dir() {
  echo ""
  echo -e "${BLUE}Would you like to use a custom output directory? (y/n) ${NC}"
  echo -e "Default: ${DEFAULT_OUTPUT_DIR}"
  read -r use_custom_dir
  
  if [[ "$use_custom_dir" == "y" || "$use_custom_dir" == "Y" ]]; then
    echo -n "Enter output directory path: "
    read -r output_dir
    
    # Check if the path is absolute or relative
    if [[ "$output_dir" != /* ]]; then
      # Convert to absolute path
      output_dir="$PROJECT_ROOT/$output_dir"
    fi
    
    echo -e "Using output directory: ${YELLOW}$output_dir${NC}"
  else
    output_dir="$PROJECT_ROOT/postman-export/workspaces"
    echo -e "Using default output directory: ${YELLOW}$output_dir${NC}"
  fi
}

# Check for dependencies
check_dependencies() {
  if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}Node.js is not installed. Please install Node.js before continuing.${NC}"
    exit 1
  fi
  
  # Switch to project root to check for package.json
  cd "$PROJECT_ROOT"
  
  if [ ! -f package.json ]; then
    echo -e "${YELLOW}Warning: package.json not found. Are you in the correct directory?${NC}"
  fi
  
  # Check if dependencies are installed
  if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Node modules not found. Installing dependencies...${NC}"
    npm install
  fi
  
  # Check specifically for Handlebars
  if ! grep -q "handlebars" package.json; then
    echo -e "${YELLOW}Handlebars dependency not found in package.json. Installing...${NC}"
    npm install handlebars
  fi
}

# Function to open the HTML report in the default browser
open_report() {
  echo ""
  echo -e "${BLUE}Would you like to open the HTML report in your browser? (y/n) ${NC}"
  read -r open_browser
  
  if [[ "$open_browser" == "y" || "$open_browser" == "Y" ]]; then
    report_path="$output_dir/admin-report.html"
    
    if [[ "$OSTYPE" == "darwin"* ]]; then
      # macOS
      open "$report_path"
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
      # Linux
      xdg-open "$report_path"
    elif [[ "$OSTYPE" == "cygwin" || "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
      # Windows
      start "$report_path"
    else
      echo -e "${YELLOW}Couldn't determine how to open the report on your system.${NC}"
      echo -e "Report is located at: ${report_path}"
    fi
  fi
}

# Main script execution
echo -e "${BLUE}This script will generate a report of all team workspaces and their admin users.${NC}"
check_dependencies
check_api_key
get_output_dir

# Run the workspace admin report
echo -e "${GREEN}Fetching workspace data and generating report...${NC}"
cd "$PROJECT_ROOT" && node get-workspace-admins/get-team-workspaces.js "$output_dir"

# Check if the report was generated successfully
if [ $? -eq 0 ]; then
  echo -e "${GREEN}Report generated successfully!${NC}"
  echo -e "JSON data saved to: ${YELLOW}$output_dir/workspace-admins-report.json${NC}"
  echo -e "HTML report saved to: ${YELLOW}$output_dir/admin-report.html${NC}"
  
  # Ask if the user wants to open the report
  open_report
else
  echo -e "${YELLOW}Error generating the report. Please check the console output for details.${NC}"
fi

exit 0
