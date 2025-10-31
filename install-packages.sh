#!/bin/bash

echo "Installing shared packages..."

# Install shared-types
cd packages/shared-types
npm install
cd ../..

# Install api-services
cd packages/api-services
npm install
cd ../..

# Install ui-components (if not already done)
cd packages/ui-components
npm install
cd ../..

# Install frontend
cd frontend
npm install
cd ..

# Install admin-frontend
cd admin-frontend
npm install
cd ..

echo "All packages installed successfully!"
