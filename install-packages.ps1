Write-Host "Installing shared packages..." -ForegroundColor Green

# Install shared-types
Set-Location packages/shared-types
npm install
Set-Location ../..

# Install api-services
Set-Location packages/api-services
npm install
Set-Location ../..

# Install ui-components (if not already done)
Set-Location packages/ui-components
npm install
Set-Location ../..

# Install frontend
Set-Location frontend
npm install
Set-Location ..

# Install admin-frontend
Set-Location admin-frontend
npm install
Set-Location ..

Write-Host "All packages installed successfully!" -ForegroundColor Green
