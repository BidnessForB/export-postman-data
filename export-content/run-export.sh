#!/bin/bash

# Colors for better readability
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Default output directory
DEFAULT_OUTPUT_DIR="../postman-export"

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
# Get the parent directory (project root)
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Display a welcome message
echo -e "${GREEN}=================================${NC}"
echo -e "${GREEN}Postman Content Exporter${NC}"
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

# Display the main menu
show_menu() {
  echo ""
  echo -e "${BLUE}Choose an export option:${NC}"
  echo "1) Export all collections (individual files)"
  echo "2) Export all collections (consolidated file)"
  echo "3) Export all environments"
  echo "4) Export both collections and environments"
  echo "5) Export everything to a single consolidated JSON file"
  echo "6) Exit"
  echo ""
  echo -n "Enter your choice (1-6): "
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
    output_dir="$PROJECT_ROOT/postman-export"
    echo -e "Using default output directory: ${YELLOW}$output_dir${NC}"
  fi
}

# Function to ask about consolidated collections
ask_consolidated() {
  echo ""
  echo -e "${BLUE}Would you like to export collections as a consolidated file? (y/n) ${NC}"
  read -r use_consolidated
  
  if [[ "$use_consolidated" == "y" || "$use_consolidated" == "Y" ]]; then
    consolidated_flag="--consolidated"
    echo -e "Collections will be exported as a consolidated file."
  else
    consolidated_flag=""
    echo -e "Collections will be exported as individual files."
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
}

# Main script execution
check_dependencies
check_api_key

# Display menu and get user choice
show_menu
read -r choice

# Get output directory if needed
if [[ "$choice" -ge 1 && "$choice" -le 5 ]]; then
  get_output_dir
fi

# Process the user's choice
case $choice in
  1)
    echo -e "${GREEN}Exporting all collections as individual files...${NC}"
    cd "$PROJECT_ROOT" && node export-content/get-collections.js "$output_dir"
    ;;
  2)
    echo -e "${GREEN}Exporting all collections as a consolidated file...${NC}"
    cd "$PROJECT_ROOT" && node export-content/get-collections.js --consolidated "$output_dir"
    ;;
  3)
    echo -e "${GREEN}Exporting all environments...${NC}"
    cd "$PROJECT_ROOT" && node export-content/get-environments.js "$output_dir"
    ;;
  4)
    echo -e "${GREEN}Exporting both collections and environments...${NC}"
    ask_consolidated
    cd "$PROJECT_ROOT" && node export-content/export-all.js $consolidated_flag "$output_dir"
    ;;
  5)
    echo -e "${GREEN}Exporting everything to a single consolidated JSON file...${NC}"
    cd "$PROJECT_ROOT" && node export-content/export-consolidated.js "$output_dir"
    ;;
  6)
    echo -e "${GREEN}Exiting...${NC}"
    exit 0
    ;;
  *)
    echo -e "${YELLOW}Invalid choice. Please run the script again and select a valid option.${NC}"
    exit 1
    ;;
esac

echo ""
echo -e "${GREEN}Export completed!${NC}"
echo -e "You can find your exported files in: ${YELLOW}$output_dir${NC}"
