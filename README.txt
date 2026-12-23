DriveNow Car Rental Management System
Node.js + Express + HTML + CSS + JavaScript + Microsoft SQL Server
Authentication: Windows Integrated Authentication (no SQL username/password).

REQUIREMENTS
- Node.js 18 or newer
- Microsoft SQL Server
- SQL Server Management Studio (SSMS)
- Microsoft ODBC Driver for SQL Server (ODBC Driver 17 or 18)
- Windows account that has permission to access the SQL Server database

DATABASE SETUP
1. Open SSMS and connect to your SQL Server instance using Windows Authentication.
2. Open database.sql from this project.
3. Press F5 / Execute. It creates car_rental_db, cars and bookings, and inserts sample cars.
4. Keep SQL Server running.

NODE.JS SETUP
1. Extract this folder.
2. Copy .env.example and rename the copy to .env.
3. Open .env:
   - Default SQL Server instance: DB_SERVER=localhost
   - SQL Express named instance example: DB_SERVER=localhost\SQLEXPRESS
   - Set DB_NAME=car_rental_db
   - Do not add DB_USER or DB_PASSWORD. Windows Authentication uses the Windows account running Node.js.
4. Open Command Prompt / PowerShell in this project folder.
5. Run:
   npm install
   npm start
6. Open http://localhost:3000

PAGES
- Home: http://localhost:3000/
- Booking: http://localhost:3000/booking.html
- Admin: http://localhost:3000/admin.html

IMPORTANT WINDOWS AUTHENTICATION NOTES
- Start Node.js while signed into Windows using the same account that has access to SQL Server.
- The SQL Server login must have access to car_rental_db and permissions to SELECT/INSERT/UPDATE the project tables. If required, a database administrator can grant this.
- For a named SQL Server instance, use its exact instance name in DB_SERVER (for example localhost\SQLEXPRESS).
- The msnodesqlv8 package uses the Microsoft SQL Server ODBC driver. Install a current ODBC Driver 17 or 18 if it is missing.
- This classroom/demo admin page has no login protection. Do not expose it publicly without adding authentication.
