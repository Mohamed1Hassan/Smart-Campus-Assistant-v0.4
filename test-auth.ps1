# Authentication Test Script for PowerShell
# Tests all authentication endpoints and scenarios

$BASE_URL = "http://localhost:3001"
$API_BASE = "$BASE_URL/api/auth"

# Test data
$testUser = @{
    universityId = "20221245"
    email = "mohamed.hassan@university.edu"
    password = "123456"
    role = "student"
    firstName = "Mohamed"
    lastName = "Hassan"
}

function Write-TestResult {
    param(
        [string]$TestName,
        [bool]$Passed,
        [string]$Message = ""
    )
    
    $status = if ($Passed) { "✅ PASS" } else { "❌ FAIL" }
    $color = if ($Passed) { "Green" } else { "Red" }
    
    Write-Host "`n🧪 Testing: $TestName" -ForegroundColor Blue
    Write-Host "$status $Message" -ForegroundColor $color
}

function Test-HealthCheck {
    Write-Host "`n🚀 Starting Authentication System Tests" -ForegroundColor Yellow
    Write-Host "==========================================" -ForegroundColor Yellow
    
    try {
        $response = Invoke-WebRequest -Uri "$API_BASE/health" -Method GET -ErrorAction Stop
        $data = $response.Content | ConvertFrom-Json
        
        if ($data.success) {
            Write-TestResult "Health Check" $true "Server is running on $BASE_URL"
            return $true
        } else {
            Write-TestResult "Health Check" $false "Server responded but not healthy"
            return $false
        }
    } catch {
        Write-TestResult "Health Check" $false "Server is not running: $($_.Exception.Message)"
        return $false
    }
}

function Test-Registration {
    try {
        $body = $testUser | ConvertTo-Json
        $response = Invoke-WebRequest -Uri "$API_BASE/register" -Method POST -Body $body -ContentType "application/json" -ErrorAction Stop
        $data = $response.Content | ConvertFrom-Json
        
        if ($data.success) {
            Write-TestResult "User Registration" $true "User registered successfully (ID: $($data.data.user.id))"
            return $true
        } else {
            Write-TestResult "User Registration" $false $data.message
            return $false
        }
    } catch {
        $errorData = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorData)
        $errorContent = $reader.ReadToEnd() | ConvertFrom-Json
        Write-TestResult "User Registration" $false $errorContent.message
        return $false
    }
}

function Test-Login {
    try {
        $loginData = @{
            universityId = $testUser.universityId
            password = $testUser.password
        }
        $body = $loginData | ConvertTo-Json
        $response = Invoke-WebRequest -Uri "$API_BASE/login" -Method POST -Body $body -ContentType "application/json" -ErrorAction Stop
        $data = $response.Content | ConvertFrom-Json
        
        if ($data.success) {
            Write-TestResult "User Login" $true "Login successful (Role: $($data.data.user.role))"
            return $data.data.accessToken
        } else {
            Write-TestResult "User Login" $false $data.message
            return $null
        }
    } catch {
        $errorData = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorData)
        $errorContent = $reader.ReadToEnd() | ConvertFrom-Json
        Write-TestResult "User Login" $false $errorContent.message
        return $null
    }
}

function Test-GetCurrentUser {
    param([string]$accessToken)
    
    try {
        $headers = @{
            "Authorization" = "Bearer $accessToken"
        }
        $response = Invoke-WebRequest -Uri "$API_BASE/me" -Method GET -Headers $headers -ErrorAction Stop
        $data = $response.Content | ConvertFrom-Json
        
        if ($data.success) {
            Write-TestResult "Get Current User" $true "User: $($data.data.user.firstName) $($data.data.user.lastName)"
            return $true
        } else {
            Write-TestResult "Get Current User" $false $data.message
            return $false
        }
    } catch {
        $errorData = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorData)
        $errorContent = $reader.ReadToEnd() | ConvertFrom-Json
        Write-TestResult "Get Current User" $false $errorContent.message
        return $false
    }
}

function Test-InvalidCredentials {
    try {
        $invalidData = @{
            universityId = $testUser.universityId
            password = "wrongpassword"
        }
        $body = $invalidData | ConvertTo-Json
        $response = Invoke-WebRequest -Uri "$API_BASE/login" -Method POST -Body $body -ContentType "application/json" -ErrorAction Stop
        $data = $response.Content | ConvertFrom-Json
        
        if (-not $data.success -and $data.message -like "*Password must be 1-9 digits*") {
            Write-TestResult "Invalid Credentials" $true "Password validation working correctly"
            return $true
        } else {
            Write-TestResult "Invalid Credentials" $false "Expected password validation error"
            return $false
        }
    } catch {
        $errorData = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorData)
        $errorContent = $reader.ReadToEnd() | ConvertFrom-Json
        if ($errorContent.message -like "*Password must be 1-9 digits*") {
            Write-TestResult "Invalid Credentials" $true "Password validation working correctly"
            return $true
        } else {
            Write-TestResult "Invalid Credentials" $false $errorContent.message
            return $false
        }
    }
}

function Test-InvalidUniversityId {
    try {
        $invalidData = @{
            universityId = "123"
            password = $testUser.password
        }
        $body = $invalidData | ConvertTo-Json
        $response = Invoke-WebRequest -Uri "$API_BASE/login" -Method POST -Body $body -ContentType "application/json" -ErrorAction Stop
        $data = $response.Content | ConvertFrom-Json
        
        if (-not $data.success -and $data.message -like "*University ID must be 8 digits*") {
            Write-TestResult "Invalid University ID" $true "University ID validation working correctly"
            return $true
        } else {
            Write-TestResult "Invalid University ID" $false "Expected university ID validation error"
            return $false
        }
    } catch {
        $errorData = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorData)
        $errorContent = $reader.ReadToEnd() | ConvertFrom-Json
        if ($errorContent.message -like "*University ID must be 8 digits*") {
            Write-TestResult "Invalid University ID" $true "University ID validation working correctly"
            return $true
        } else {
            Write-TestResult "Invalid University ID" $false $errorContent.message
            return $false
        }
    }
}

function Test-MissingFields {
    try {
        $incompleteData = @{
            universityId = $testUser.universityId
            # Missing password
        }
        $body = $incompleteData | ConvertTo-Json
        $response = Invoke-WebRequest -Uri "$API_BASE/login" -Method POST -Body $body -ContentType "application/json" -ErrorAction Stop
        $data = $response.Content | ConvertFrom-Json
        
        if (-not $data.success -and $data.message -like "*University ID and password are required*") {
            Write-TestResult "Missing Fields" $true "Required fields validation working correctly"
            return $true
        } else {
            Write-TestResult "Missing Fields" $false "Expected required fields validation error"
            return $false
        }
    } catch {
        $errorData = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorData)
        $errorContent = $reader.ReadToEnd() | ConvertFrom-Json
        if ($errorContent.message -like "*University ID and password are required*") {
            Write-TestResult "Missing Fields" $true "Required fields validation working correctly"
            return $true
        } else {
            Write-TestResult "Missing Fields" $false $errorContent.message
            return $false
        }
    }
}

# Run all tests
$results = @{
    healthCheck = $false
    registration = $false
    login = $false
    getCurrentUser = $false
    invalidCredentials = $false
    invalidUniversityId = $false
    missingFields = $false
}

# Test 1: Health Check
$results.healthCheck = Test-HealthCheck
if (-not $results.healthCheck) {
    Write-Host "`n❌ Server is not running. Please start the server first." -ForegroundColor Red
    exit 1
}

# Test 2: Registration
$results.registration = Test-Registration

# Test 3: Login
$accessToken = Test-Login
$results.login = $accessToken -ne $null

# Test 4: Get Current User (only if login succeeded)
if ($accessToken) {
    $results.getCurrentUser = Test-GetCurrentUser $accessToken
}

# Test 5: Invalid Credentials
$results.invalidCredentials = Test-InvalidCredentials

# Test 6: Invalid University ID
$results.invalidUniversityId = Test-InvalidUniversityId

# Test 7: Missing Fields
$results.missingFields = Test-MissingFields

# Summary
Write-Host "`n📊 Test Results Summary" -ForegroundColor Yellow
Write-Host "========================" -ForegroundColor Yellow

$passedTests = ($results.Values | Where-Object { $_ -eq $true }).Count
$totalTests = $results.Count

foreach ($test in $results.GetEnumerator()) {
    $status = if ($test.Value) { "✅ PASS" } else { "❌ FAIL" }
    $color = if ($test.Value) { "Green" } else { "Red" }
    Write-Host "$status $($test.Key)" -ForegroundColor $color
}

Write-Host "`nOverall: $passedTests/$totalTests tests passed" -ForegroundColor Yellow

if ($passedTests -eq $totalTests) {
    Write-Host "`n🎉 All tests passed! Authentication system is working correctly." -ForegroundColor Green
} else {
    Write-Host "`n⚠️  Some tests failed. Please check the issues above." -ForegroundColor Red
}
