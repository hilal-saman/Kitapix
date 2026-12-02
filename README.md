# Kitapix

Kitapix is a full-stack e-commerce project that combines a custom Apriori implementation with content-based scoring to recommend products based on users' shopping behavior.

## Features

- Product search with real-time suggestions
- Category browsing, filtering, sorting, pagination, and bestsellers ranked by historical order frequency
- Barcode-based product details, book editions, and other books by the author
- User registration, JWT authentication, and BCrypt password hashing
- Favorites, dynamic favorite counts, and product ratings (0–10) with optional reviews
- Shopping cart with local storage, server synchronization, stock validation, and a one-copy limit per e-book
- Simulated checkout with server-side pricing and stock validation
- Product-based, category-based, and purchase history recommendations
- Responsive design for desktop, tablet, and mobile devices

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | HTML, CSS, JavaScript |
| Desktop Test Client (Optional) | C#, Windows Forms (.NET 8) |
| Backend | C#, ASP.NET Core Web API (.NET 10) |
| Recommendation Service | Python 3.11, FastAPI, Uvicorn |
| Data Processing | pandas, NumPy, SQLAlchemy, pyodbc, openpyxl |
| Database | Microsoft SQL Server |
| Authentication | JWT, BCrypt |

## System Architecture

```mermaid
flowchart TD
    A[Web Frontend] <-->|HTTP / JSON| B[ASP.NET Core Web API]
    B <-->|HTTP / JSON| C[Python FastAPI]
    B <--> D[(SQL Server)]
    C <--> D
    E[Excel Datasets] --> F[Data Preprocessing]
    F --> D
```

ASP.NET Core manages authentication, carts, favorites, reviews, and orders. FastAPI handles product queries, search, category browsing, and recommendation generation.

## Recommendation System

Apriori is implemented from scratch, including frequent itemset generation and candidate pruning. At startup, historical orders are grouped into product-name and main-category baskets, which are analyzed separately.

### Algorithm Parameters

| Parameter | Value |
| --- | --- |
| Minimum support | 0.0002 (0.02%) |
| Maximum itemset size | 3 |
| Maximum recommendations | 15 |
| Minimum confidence (category-based mode) | 0.05 (5%) |
| Maximum categories (category-based mode) | 3 |

### Product-Based Recommendations

Related products are identified by matching frequent itemsets against the input product names. The highest confidence for each candidate is combined with a metadata similarity score using these weights:

| Product Feature | Weight |
| --- | --- |
| Main category | 0.3 |
| Subcategory | 0.5 |
| Publisher | 0.2 |

**Total score = Apriori confidence + Metadata similarity score**

If Apriori produces fewer than 15 candidates, additional products are considered using metadata similarity alone, multiplied by 0.3. Results are ranked by total score and historical product frequency.

### Category-Based Recommendations

Apriori identifies related main categories from the cart, retaining associations with at least 5% confidence. Existing cart categories are also included with a fixed score of 0.15. Products from up to three of the highest-scoring categories are selected in a round-robin manner to promote diversity, then ranked by category score and historical product frequency.

### Purchase History-Based Recommendations

The order history page reuses the product-based algorithm with previously purchased product names as input.

| Page | Input | Available Modes |
| --- | --- | --- |
| Shopping cart | Products currently in the cart | Product-based and category-based |
| Order history | Previously purchased products | Product-based |

Both modes exclude input products, retain candidates meeting the minimum product support, and prioritize in-stock editions.

## Database

The application uses the `UrunOneriDB` database. `database.sql` creates the database and application tables; `veri.py` creates and populates `UrunScraping`.

| Table | Description |
| --- | --- |
| UrunScraping | Product metadata and historical purchase data |
| Kullanicilar | User accounts |
| Sepetler | Shopping carts |
| Favoriler | Favorite products |
| Degerlendirmeler | Product ratings and reviews |
| Siparisler | Customer orders |
| SiparisUrunleri | Individual order items |

## Installation and Setup

### Prerequisites

- Windows
- Git
- .NET 10 SDK
- Python 3.11
- Microsoft SQL Server
- SQL Server Management Studio
- Microsoft ODBC Driver 17 for SQL Server
- Visual Studio Code with the Live Server extension

### 1. Clone the Repository

```powershell
git clone https://github.com/hilal-saman/Kitapix.git
cd Kitapix
```

### 2. Set Up the Database

Execute `database.sql` in SQL Server Management Studio. The project connects to `localhost` using Windows Authentication. If your SQL Server instance name differs, update the Python and ASP.NET Core connection strings accordingly.

### 3. Install Python Dependencies

From the root directory of the project, install the required Python packages:

```powershell
py -3.11 -m pip install -r requirements.txt
```

### 4. Prepare the Dataset

Place `ecom_order_data.xlsx` and `urunler_scraping.xlsx` in `yeni_veri_tablosu`, then run:

```powershell
cd yeni_veri_tablosu
py -3.11 veri.py
```

The script cleans and matches data by barcode, calculates discount status, generates simulated stock quantities, and imports the results into `UrunScraping`. Running it again replaces this table and regenerates stock quantities.

### 5. Start the Recommendation Service

From the project root, open a new terminal:

```powershell
cd algoritma
py -3.11 -m uvicorn apriori:app --reload
```

Python API: http://127.0.0.1:8000 · [FastAPI documentation](http://127.0.0.1:8000/docs)

### 6. Configure JWT Authentication

Create an `appsettings.Development.json` file inside the `backend` directory:

```json
{
  "JwtSettings": {
    "SecretKey": "YOUR_GENERATED_SECRET_KEY"
  }
}
```

Generate a random secret key using PowerShell:

```powershell
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
$rng.Dispose()
```

Replace `YOUR_GENERATED_SECRET_KEY` with the generated value.

Keep this configuration file private. It is excluded from version control by `.gitignore`.

### 7. Start the ASP.NET Core API

Open a new PowerShell terminal in the root directory of the project.

```powershell
cd backend
dotnet restore
$env:ASPNETCORE_ENVIRONMENT = "Development"
dotnet run --urls "http://localhost:5005"
```

Backend API: http://localhost:5005 · [Swagger documentation](http://localhost:5005/swagger/index.html)

### 8. Start the Frontend

With both APIs running, open the project root in VS Code and use Live Server on `web_arayuz/index.html`.

Application: http://127.0.0.1:5500/web_arayuz/index.html

### Optional: Windows Forms Test Client

The `urun_oneri_arayuz` project is a desktop client created to test the recommendation engine before the web frontend was developed. It supports both recommendation modes and displays product scores and frequencies.

With both APIs running and the .NET 8 Windows Desktop Runtime installed, run from the project root:

```powershell
dotnet run --project urun_oneri_arayuz/urun_oneri_arayuz.csproj
```

Enter exact product names from the catalog, separated by commas.

## Main Application Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/register` | Register a new user |
| POST | `/api/login` | Authenticate a user and generate a JWT |
| GET | `/api/tum_urunler` | Load the product catalog |
| POST | `/api/arama` | Search products |
| POST | `/api/kategori_urunleri` | Browse products by category |
| GET | `/api/urun_detay/{barkod}` | Retrieve product details |
| GET | `/api/yazarin_kitaplari/{barkod}` | Retrieve other books by an author |
| POST | `/api/urun_oneri` | Generate personalized recommendations |
| GET | `/api/degerlendirme/{barkod}` | Retrieve product ratings and reviews |
| POST | `/api/degerlendirme` | Submit a product rating and review |
| GET | `/api/favoriler` | Retrieve the user's favorites |
| POST | `/api/favoriler` | Add a product to favorites |
| DELETE | `/api/favoriler/{barkod}` | Remove a product from favorites |
| GET | `/api/sepet` | Retrieve the user's cart |
| POST | `/api/sepet/sync` | Synchronize the shopping cart |
| GET | `/api/siparisler` | Retrieve order history |
| POST | `/api/siparisler` | Create a simulated order |

## Screenshots

### Home Page

![Kitapix home page](screenshots/homepage.png)

### Category Browsing and Filtering

![Product catalog with category filters and pagination](screenshots/category.png)

### Product Details and Reviews

![Product details, other books by the author, ratings, and reviews](screenshots/product-detail.png)

### Shopping Cart and Personalized Recommendations

![Shopping cart with product-based and category-based recommendation options](screenshots/cartpage.png)

### Order History and Purchase-Based Recommendations

![Order history with personalized product recommendations](screenshots/order-history.png)

### Favorites

![User's favorite products](screenshots/favoritepage.png)

### Windows Forms Test Client

![Desktop recommendation test client displaying product scores and frequencies](screenshots/windows-forms.png)

## Project Scope

Kitapix is an educational project for local demonstration. Checkout, inventory, and password recovery are simulated. No real payments are processed or password recovery emails sent. It is not intended for production use.

## Author

Hilal Şaman
