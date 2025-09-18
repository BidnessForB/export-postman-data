#!/bin/bash

# Colors for better readability
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}The run-export.sh script has been moved to the export-content directory.${NC}"
echo -e "${GREEN}Redirecting to ./export-content/run-export.sh...${NC}"
echo ""

# Execute the script from the export-content directory
./export-content/run-export.sh
