# 🚀 TechAPI - Complete Setup Guide

## 📁 Project Structure

```
TechAPI/
├── Configuration/
│   └── JwtSettings.cs
├── Controllers/
│   ├── AuthController.cs
│   ├── CartController.cs
│   └── ProductsController.cs
├── Data/
│   └── TechStoreContext.cs
├── Helpers/
│   └── PasswordHasher.cs
├── Middleware/
│   └── ExceptionHandlingMiddleware.cs
├── Models/
│   ├── DTOs/
│   │   └── DTOs.cs
│   ├── Cart.cs
│   ├── Category.cs
│   ├── Product.cs
│   └── User.cs
├── Services/
│   ├── Interfaces.cs
│   ├── AuthService.cs
│   ├── CartService.cs
│   └── TokenService.cs
├── appsettings.json
├── Program.cs
└── TechAPI.csproj
```

---

## 🎯 Step-by-Step Setup

### Step 1: Create New Project Folder

```bash
mkdir TechAPI
cd TechAPI
```

### Step 2: Copy All Files

Copy all the provided files into your `TechAPI` folder maintaining the folder structure shown above.

### Step 3: Restore Packages

```bash
dotnet restore
```

### Step 4: Create Database

Run these commands to create your database:

```bash
# Add initial migration
dotnet ef migrations add InitialCreate

# Create database
dotnet ef database update
```

**If you don't have EF Core tools installed:**

```bash
dotnet tool install --global dotnet-ef
```

### Step 5: Run the API

```bash
dotnet run
```

The API will start at: `https://localhost:7297`

---

## 📊 Database Schema

The migration will create these tables:

### Users
- UserID (PK)
- Username
- Email (Unique)
- PasswordHash
- CreatedDate

### Products
- ProductID (PK)
- ProductName
- Description
- Price
- StockQuantity
- ImageURL
- CategoryID (FK)

### Categories
- CategoryID (PK)
- CategoryName
- Description

### Carts
- CartID (PK)
- UserID (FK)
- ProductID (FK)
- Quantity
- AddedDate
- Unique constraint on (UserID, ProductID)

---

## 🧪 Testing the API

### 1. Open Swagger

Navigate to: `https://localhost:7297`

### 2. Register a User

**POST** `/api/Auth/register`

```json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "Test123!"
}
```

Response:
```json
{
  "userID": 1,
  "username": "testuser",
  "email": "test@example.com",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresAt": "2026-03-02T15:00:00Z"
}
```

### 3. Login

**POST** `/api/Auth/login`

```json
{
  "email": "test@example.com",
  "password": "Test123!"
}
```

### 4. Add Products (Manual via Database)

Since there's no product creation endpoint exposed, add test products directly to the database:

```sql
INSERT INTO Categories (CategoryName, Description) 
VALUES ('Electronics', 'Electronic devices');

INSERT INTO Products (ProductName, Description, Price, StockQuantity, CategoryID, ImageURL)
VALUES 
('Laptop', 'High-performance laptop', 999.99, 10, 1, 'https://example.com/laptop.jpg'),
('Mouse', 'Wireless mouse', 29.99, 50, 1, 'https://example.com/mouse.jpg');
```

### 5. Get Products

**GET** `/api/Products`

Response:
```json
[
  {
    "productID": 1,
    "productName": "Laptop",
    "description": "High-performance laptop",
    "price": 999.99,
    "stockQuantity": 10,
    "imageURL": "https://example.com/laptop.jpg",
    "categoryID": 1,
    "category": {
      "categoryID": 1,
      "categoryName": "Electronics"
    }
  }
]
```

### 6. Add to Cart (Requires Authentication)

In Swagger, click **Authorize** button and paste your token: `Bearer YOUR_TOKEN_HERE`

**POST** `/api/Cart`

```json
{
  "productID": 1,
  "quantity": 2
}
```

### 7. Get Cart

**GET** `/api/Cart`

Response:
```json
[
  {
    "cartID": 1,
    "productID": 1,
    "productName": "Laptop",
    "productImage": "https://example.com/laptop.jpg",
    "price": 999.99,
    "quantity": 2,
    "subtotal": 1999.98,
    "addedDate": "2026-03-02T10:30:00Z"
  }
]
```

---

## 🔧 Configuration

### appsettings.json

All configuration is in `appsettings.json`:

**Connection String:**
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=(localdb)\\MSSQLLocalDB;Database=TechStoreDB;Trusted_Connection=True;TrustServerCertificate=True"
}
```

**JWT Settings:**
```json
"Jwt": {
  "Key": "SUPER_SECRET_KEY_CHANGE_THIS_123456789",
  "Issuer": "TechAPI",
  "Audience": "TechAPIUsers",
  "ExpireMinutes": 60
}
```

**CORS:**
```json
"AllowedOrigins": [
  "http://localhost:4200",
  "https://localhost:4200"
]
```

---

## 📦 NuGet Packages Used

All packages are in `TechAPI.csproj`:

- **Microsoft.AspNetCore.Authentication.JwtBearer** (8.0.2) - JWT auth
- **Microsoft.EntityFrameworkCore.SqlServer** (8.0.2) - Database
- **Microsoft.EntityFrameworkCore.Tools** (8.0.2) - Migrations
- **Serilog.AspNetCore** (8.0.1) - Logging
- **Swashbuckle.AspNetCore** (6.5.0) - Swagger

---

## 🛠️ Common Commands

### Database Migrations

```bash
# Add a new migration
dotnet ef migrations add MigrationName

# Update database
dotnet ef database update

# Remove last migration
dotnet ef migrations remove

# Drop database
dotnet ef database drop
```

### Build & Run

```bash
# Restore packages
dotnet restore

# Build
dotnet build

# Run
dotnet run

# Run with watch (auto-restart on changes)
dotnet watch run
```

---

## 🔍 API Endpoints

### Auth Endpoints (Public)
- `POST /api/Auth/register` - Register new user
- `POST /api/Auth/login` - Login user

### Product Endpoints (Public)
- `GET /api/Products` - Get all products
- `GET /api/Products/{id}` - Get product by ID
- Query params: `?category=Electronics&limit=20`

### Cart Endpoints (Requires Authentication)
- `GET /api/Cart` - Get user's cart
- `POST /api/Cart` - Add item to cart
- `PUT /api/Cart/{cartId}` - Update cart item quantity
- `DELETE /api/Cart/{cartId}` - Remove item from cart

### Health Check
- `GET /health` - API health status

---

## 📝 Logging

Logs are written to:
- **Console** - All logs
- **File** - `logs/techapi-YYYYMMDD.txt` - Daily rolling logs

Log levels:
- Information - General flow
- Warning - Unexpected events
- Error - Errors and exceptions
- Fatal - Critical failures

---

## 🐛 Troubleshooting

### "Cannot connect to SQL Server"

**Solution:**
1. Check SQL Server is running
2. Verify connection string in `appsettings.json`
3. Try using Server Explorer in Visual Studio to test connection

### "Packages not found"

**Solution:**
```bash
dotnet restore
dotnet build
```

### "Database does not exist"

**Solution:**
```bash
dotnet ef database update
```

### "JWT Key too short"

**Solution:**
Make sure your JWT Key in `appsettings.json` is at least 32 characters.

---

## ✅ Verification Checklist

After setup, verify:

- [ ] `dotnet restore` completes successfully
- [ ] `dotnet build` compiles without errors
- [ ] Database migrations run: `dotnet ef database update`
- [ ] API starts: `dotnet run`
- [ ] Swagger UI loads at `https://localhost:7297`
- [ ] Health check returns: `GET /health` → `Healthy`
- [ ] Can register a user
- [ ] Can login and receive token
- [ ] Can add products (manually via DB)
- [ ] Can get products list
- [ ] Can add to cart (with auth token)
- [ ] Can view cart

---

## 🎯 Next Steps

1. **Seed Database**: Add sample products and categories
2. **Add More Endpoints**: Order management, user profile
3. **Add Authorization**: Role-based access (Admin, User)
4. **Add Caching**: Redis for frequently accessed data
5. **Add Tests**: Unit and integration tests
6. **Deploy**: Azure, AWS, or Docker

---

## 📞 Support

If you encounter issues:

1. Check the logs in `logs/` folder
2. Verify all files are in correct folders
3. Ensure all packages are restored
4. Check database is created and migrations applied

---

**You're all set! 🎉**

Your production-ready API is now running with:
✅ Clean Architecture
✅ Service Layer
✅ JWT Authentication
✅ Global Error Handling
✅ Structured Logging
✅ Swagger Documentation
✅ Health Checks
