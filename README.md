# Postman Content Exporter

This repository has been reorganized. All scripts are now in the [export-content directory](./export-content) for better organization.

## Prerequisites

- Node.js (v14 or later recommended)
- A Postman API key with read access to your collections and environments

## Setup

Please see the detailed setup instructions in the [export-content README](./export-content/README.md).

## Quick Start

1. Install dependencies:
   ```
   npm install
   ```

2. Set your Postman API key as an environment variable:
   ```
   export POSTMAN_API_KEY="your-api-key-here"
   ```

3. Run the interactive shell script:
   ```
   ./export-content/run-export.sh
   ```

For more detailed information, please check the [export-content README](./export-content/README.md).
