# ⚡ QUICK START - 60 Seconds to Running API

## 🎯 What You Have

✅ **20 files** - Complete .NET 8 Web API  
✅ **All configured** - Just needs database setup  
✅ **Production-ready** - Clean architecture + best practices

---

## 🚀 Get Running (5 Steps)

### Step 1: Extract & Navigate
```bash
# Extract the TechAPI-Complete folder to your desired location
# Then navigate to it:
cd TechAPI-Complete
```

### Step 2: Install EF Core Tools (One-time only)
```bash
dotnet tool install --global dotnet-ef
```

### Step 3: Restore Packages
```bash
dotnet restore
```

### Step 4: Create Database
```bash
dotnet ef migrations add InitialCreate
dotnet ef database update
```

### Step 5: Run!
```bash
dotnet run
```

✅ **Done!** Open browser: **https://localhost:7297**

---

## 📋 If You Get Errors

### Error: "dotnet command not found"
**Fix:** Install .NET 8 SDK from https://dotnet.microsoft.com/download

### Error: "dotnet-ef not found"
**Fix:** Run: `dotnet tool install --global dotnet-ef`

### Error: "Cannot connect to database"
**Fix:** Make sure SQL Server LocalDB is installed (comes with Visual Studio)

### Error: "Port already in use"
**Fix:** Close other apps or change port in Program.cs

---

## 🎮 Test It

### 1. Open Swagger UI
Go to: `https://localhost:7297`

### 2. Register a User
Click **POST /api/Auth/register** → Try it out:
```json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "Test123!"
}
```

### 3. Copy the Token
From the response, copy the `token` value

### 4. Authorize
Click **Authorize** button (top right)  
Paste: `Bearer YOUR_TOKEN_HERE`

### 5. Add to Cart
First add a product to database manually (see below), then:
Click **POST /api/Cart** → Try it out:
```json
{
  "productID": 1,
  "quantity": 2
}
```

---

## 📦 Add Sample Products

### Option 1: Using SQL Server Management Studio
1. Connect to `(localdb)\MSSQLLocalDB`
2. Open TechStoreDB database
3. Run this SQL:

```sql
INSERT INTO Categories (CategoryName, Description) 
VALUES ('Electronics', 'Electronic devices');

INSERT INTO Products (ProductName, Description, Price, StockQuantity, CategoryID, ImageURL)
VALUES 
('Laptop', 'High-performance laptop', 999.99, 10, 1, 'https://example.com/laptop.jpg'),
('Mouse', 'Wireless mouse', 29.99, 50, 1, 'https://example.com/mouse.jpg'),
('Keyboard', 'Mechanical keyboard', 79.99, 30, 1, 'https://example.com/keyboard.jpg');
```

### Option 2: Using Visual Studio
1. Open **View → SQL Server Object Explorer**
2. Expand **(localdb)\MSSQLLocalDB → Databases → TechStoreDB**
3. Right-click Categories → **View Data**
4. Add rows manually

---

## 🎯 What Each Command Does

| Command | What It Does |
|---------|--------------|
| `dotnet restore` | Downloads NuGet packages |
| `dotnet ef migrations add` | Creates database migration |
| `dotnet ef database update` | Creates database tables |
| `dotnet run` | Starts the API |
| `dotnet watch run` | Auto-restart on code changes |
| `dotnet build` | Compiles the project |

---

## 📁 Where Everything Is

```
TechAPI-Complete/
├── Configuration/         ← Settings classes
├── Controllers/          ← API endpoints
├── Data/                 ← Database
├── Models/               ← Database tables
├── Services/             ← Business logic
├── Program.cs            ← Start here
└── appsettings.json      ← Configure here
```

---

## 🔧 Quick Settings

Edit **appsettings.json** to change:

- Database connection
- JWT secret key
- Token expiration
- CORS origins
- Log levels

---

## 📚 Need More Help?

Read these files in order:
1. **README.md** - Overview & features
2. **FILE-STRUCTURE.md** - File organization
3. **SETUP-GUIDE.md** - Detailed instructions

---

## ✅ Success Checklist

- [ ] `dotnet restore` completed
- [ ] `dotnet ef database update` succeeded
- [ ] `dotnet run` starts without errors
- [ ] Browser opens to Swagger UI
- [ ] Can register a user
- [ ] Can login and get token
- [ ] Can add items to cart

---

**That's it! You're running! 🎉**

For questions or issues, check the error logs in `logs/` folder.
