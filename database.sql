
IF DB_ID(N'car_rental_db') IS NULL
BEGIN
    CREATE DATABASE car_rental_db;
END
GO

USE car_rental_db;
GO

IF OBJECT_ID(N'dbo.bookings', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.bookings (
        id INT IDENTITY(1,1) PRIMARY KEY,
        customer_name NVARCHAR(120) NOT NULL,
        email NVARCHAR(150) NOT NULL,
        phone NVARCHAR(30) NOT NULL,
        car_id INT NOT NULL,
        pickup_date DATE NOT NULL,
        return_date DATE NOT NULL,
        total_days INT NOT NULL,
        total_price DECIMAL(12,2) NOT NULL,
        status NVARCHAR(20) NOT NULL CONSTRAINT DF_bookings_status DEFAULT N'Pending',
        created_at DATETIME2 NOT NULL CONSTRAINT DF_bookings_created DEFAULT SYSDATETIME(),
        CONSTRAINT CK_bookings_status CHECK (status IN (N'Pending',N'Approved',N'Rejected',N'Completed')),
        CONSTRAINT CK_booking_dates CHECK (return_date > pickup_date)
    );
END
GO

IF OBJECT_ID(N'dbo.cars', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.cars (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(100) NOT NULL,
        model NVARCHAR(100) NOT NULL,
        price_per_day DECIMAL(12,2) NOT NULL,
        image_url NVARCHAR(500) NULL,
        availability NVARCHAR(20) NOT NULL CONSTRAINT DF_cars_availability DEFAULT N'Available',
        CONSTRAINT CK_cars_availability CHECK (availability IN (N'Available',N'Unavailable'))
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.cars)
BEGIN
    INSERT INTO dbo.cars (name, model, price_per_day, image_url)
    VALUES
    (N'Toyota Corolla', N'2022 Grande', 8500, N'https://images.unsplash.com/photo-1623869675781-80aa31012a5a?w=900'),
    (N'Honda Civic', N'2021 Oriel', 11000, N'https://images.unsplash.com/photo-1590362891991-f776e747a588?w=900'),
    (N'Suzuki Swift', N'2023 GLX', 6000, N'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=900'),
    (N'Kia Sportage', N'2022 AWD', 12500, N'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900');
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = N'FK_bookings_cars')
BEGIN
    ALTER TABLE dbo.bookings
    ADD CONSTRAINT FK_bookings_cars FOREIGN KEY (car_id) REFERENCES dbo.cars(id);
END
GO


