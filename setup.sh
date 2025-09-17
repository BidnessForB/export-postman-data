#!/bin/bash

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
  echo "Node.js is not installed. Please install Node.js before continuing."
  exit 1
fi

# Install dependencies
echo "Installing dependencies..."
npm install

# Prompt user for Postman API key
echo ""
echo "Please enter your Postman API key:"
read -s API_KEY
echo ""

if [ -z "$API_KEY" ]; then
  echo "No API key provided. You will need to set the POSTMAN_API_KEY environment variable manually."
else
  # Add to current shell session
  export POSTMAN_API_KEY="$API_KEY"
  
  # Check for shell type and add to appropriate profile file
  if [[ "$SHELL" == *"zsh"* ]]; then
    PROFILE_FILE="$HOME/.zshrc"
  elif [[ "$SHELL" == *"bash"* ]]; then
    if [[ "$OSTYPE" == "darwin"* ]]; then
      PROFILE_FILE="$HOME/.bash_profile"
    else
      PROFILE_FILE="$HOME/.bashrc"
    fi
  else
    PROFILE_FILE=""
  fi
  
  if [ ! -z "$PROFILE_FILE" ]; then
    echo "Would you like to add the API key to $PROFILE_FILE? (y/n)"
    read ADD_TO_PROFILE
    
    if [[ "$ADD_TO_PROFILE" == "y" || "$ADD_TO_PROFILE" == "Y" ]]; then
      echo "" >> "$PROFILE_FILE"
      echo "# Postman API Key" >> "$PROFILE_FILE"
      echo "export POSTMAN_API_KEY=\"$API_KEY\"" >> "$PROFILE_FILE"
      echo "API key added to $PROFILE_FILE"
      echo "You'll need to restart your terminal or run 'source $PROFILE_FILE' for the changes to take effect."
    fi
  else
    echo "Couldn't determine your shell profile file. You'll need to manually add the API key to your environment."
  fi
fi

echo ""
echo "Setup complete. You can now run the script with: npm run get-collections"
