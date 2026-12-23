Car Rental Management System
A local web-based car rental application built with HTML, CSS, JavaScript, Node.js, Express, and Microsoft SQL Server. Customers can browse available cars and submit rental bookings. The admin page can display bookings and update their status.
Features
- View cars marked as available in the SQL Server database.
- Submit a booking with customer details and pickup/return dates.
- Calculate the booking total using the selected car's daily rental price.
- View booking information in the admin page.
- Update booking status: Pending, Approved, Rejected, or Completed.
- Connect to SQL Server using Windows Integrated Authentication.
Technologies
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js and Express.js
- Database: Microsoft SQL Server
- SQL Server connectivity: mssql with msnodesqlv8
- ODBC: Microsoft ODBC Driver 18 for SQL Server
Requirements
Install or prepare the following before running the application:
1. Windows 10/11.
2. Node.js 22 LTS and npm.
3. Microsoft SQL Server Database Engine. SQL Server Management Studio (SSMS) is used to manage the database; SSMS alone is not the database engine.
4. Microsoft ODBC Driver 18 for SQL Server (64-bit).
5. The Windows account running Node.js must have permission to connect to the SQL Server instance and access the car_rental_db database.
Setup
1. Open the project folder
Open PowerShell in the folder that contains server.js and package.json.
2. Install project dependencies
Run this once after downloading or extracting the project:
npm install
3. Create the database
1. Open SQL Server Management Studio (SSMS).
2. Connect to the same SQL Server instance that the application will use, with Windows Authentication.
3. Open database.sql from the project folder.
4. Execute the complete script (press F5).
5. Confirm that the car_rental_db database and its dbo.cars and dbo.bookings tables were created.
The script may insert sample cars. If the script in your project differs, use the database and table names defined in that script.
4. Configure the environment
Create a file named .env in the same folder as server.js. Do not name it .env.txt.

Use these settings for the server name supplied in this setup:
PORT=3000
DB_SERVER=DESKTOP-S4AS94C
DB_NAME=car_rental_db
DB_TRUST_CERT=true
If your SQL Server is a named instance, set DB_SERVER to the exact instance name shown in SSMS, for example DESKTOP-S4AS94C\SQLEXPRESS.

The application uses Windows Integrated Authentication. It does not require a SQL username or password. It connects using the Windows account that starts the Node.js process.
5. Start the application
Run:
npm start
When the server starts, the terminal should show:
DriveNow is running at http://localhost:3000
Keep this PowerShell window open while using the application.
6. Open the website
Open the following address in your browser:
- Main website: http://localhost:3000
- Cars API test: http://localhost:3000/api/cars
- Booking page: http://localhost:3000/booking.html
- Admin page: http://localhost:3000/admin.html
To stop the server, focus the PowerShell window and press Ctrl + C on your keyboard. Ctrl + C is a keyboard shortcut; do not type it as a command.
Running the project later
After the initial setup, you do not need to run npm install every time. On a later day:
1. Make sure the SQL Server service is running.
2. Open PowerShell in the project folder.
3. Run npm start.
4. Open http://localhost:3000 in your browser.
Troubleshooting
EADDRINUSE: address already in use :::3000
Another process is already using port 3000. Check its process ID (PID):
netstat -ano | findstr :3000
Stop the process using the PID shown in the LISTENING row:
taskkill /PID <PID_NUMBER> /F
Then run npm start again. Do not stop a process unless you have confirmed it is the old project server or another process you intend to close.
ODBC error IM002 or “Data source name not found and no default driver specified”
- Confirm that ODBC Driver 18 for SQL Server (64-bit) is installed.
- Run this PowerShell command to check the installed drivers:
Get-OdbcDriver -Name "*SQL Server*"
- Confirm that the driver name used by the application is exactly ODBC Driver 18 for SQL Server.
- Restart the terminal after installing the ODBC driver.
Cannot connect to SQL Server
- Confirm the SQL Server Database Engine service is running.
- Confirm DB_SERVER matches the server/instance name used in SSMS.
- Confirm car_rental_db exists on that instance.
- Confirm the Windows account running npm start has database access.
Cars do not appear
Open http://localhost:3000/api/cars. If it returns an error, check the SQL Server error details in the PowerShell window running the server. Also confirm that dbo.cars contains rows whose availability value is Available.
Important security note
The admin page in this project is a demonstration page and is not password-protected by default. Do not deploy it publicly or use it for real customer data until proper authentication, authorization, input/security hardening, and production configuration have been added.
