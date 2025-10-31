# PowerShell script to install all dependencies for the e-commerce system

# Set error action preference
$ErrorActionPreference = "Stop"

# Function to write colored output
function Write-ColorOutput {
    param (
        [string]$Message,
        [string]$Color = "White"
    )
    Write-Host $Message -ForegroundColor $Color
}

# Function to install dependencies in a directory
function Install-Dependencies {
    param (
        [string]$Directory,
        [string]$Name
    )
    
    if (Test-Path $Directory) {
        Write-ColorOutput "`n📦 Installing dependencies for $Name..." "Green"
        
        try {
            Push-Location $Directory
            
            # Check if it's a TypeScript project
            $isTypeScript = Test-Path "tsconfig.json"
            
            Write-ColorOutput "📁 In directory: $(Get-Location)" "Cyan"
            
            if ($isTypeScript) {
                Write-ColorOutput "🔧 Detected TypeScript project, installing dev dependencies..." "Cyan"
                npm install --include=dev
            } else {
                npm install
            }
            
            # If there's a build script, run it
            $packageJson = Get-Content "package.json" -Raw | ConvertFrom-Json -ErrorAction SilentlyContinue
            if ($packageJson.scripts -and $packageJson.scripts.build) {
                Write-ColorOutput "🏗️  Building $Name..." "Cyan"
                npm run build
            }
            
            Write-ColorOutput "✅ Successfully installed dependencies for $Name" "Green"
        }
        catch {
            Write-ColorOutput "❌ Error installing dependencies for $Name : $_" "Red"
        }
        finally {
            Pop-Location
        }
    }
    else {
        Write-ColorOutput "⚠️  Directory $Directory not found, skipping..." "Yellow"
    }
}

# Main script
Write-ColorOutput "🚀 Starting installation process..." "Yellow"

try {
    # Install root dependencies
    Write-ColorOutput "`n🏠 Installing root dependencies..." "Green"
    npm install
    
    # Install common package and services
    $services = @(
        @{ Directory = "packages/common"; Name = "Common Package" },
        @{ Directory = "services/order-service"; Name = "Order Service" },
        @{ Directory = "services/payment-service"; Name = "Payment Service" },
        @{ Directory = "services/stock-service"; Name = "Stock Service" },
        @{ Directory = "services/notification-service"; Name = "Notification Service" }
    )
    
    foreach ($service in $services) {
        Install-Dependencies -Directory $service.Directory -Name $service.Name
    }
    
    Write-ColorOutput "`n🎉 All dependencies installed successfully!" "Green"
    Write-ColorOutput "`nTo start the system, run: npm run dev" "Cyan"
    Write-ColorOutput "Or check GETTING_STARTED.md for more options." "Cyan"
}
catch {
    Write-ColorOutput "❌ An error occurred: $_" "Red"
    exit 1
}
