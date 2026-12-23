
require('dotenv').config();

const express = require('express');
const sql = require('mssql/msnodesqlv8');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT || 3000);

// ======================================
// SQL SERVER CONNECTION
// Windows Integrated Authentication
// ODBC Driver 18
// ======================================

const dbServer = process.env.DB_SERVER || 'DESKTOP-S4AS94C';
const dbName = process.env.DB_NAME || 'car_rental_db';

const connectionString = [
  'Driver={ODBC Driver 18 for SQL Server}',
  `Server=${dbServer}`,
  `Database=${dbName}`,
  'Trusted_Connection=Yes',
  'Encrypt=Yes',
  'TrustServerCertificate=Yes'
].join(';') + ';';

const dbConfig = {
  connectionString: connectionString,
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

let pool;
let poolPromise;

async function getPool() {
  if (pool) {
    return pool;
  }

  if (!poolPromise) {
    poolPromise = sql.connect(dbConfig)
      .then(connection => {
        pool = connection;
        console.log('SQL Server connected successfully!');
        return pool;
      })
      .catch(error => {
        poolPromise = null;
        console.error('SQL Server connection failed:', error);
        throw error;
      });
  }

  return poolPromise;
}

// ======================================
// MIDDLEWARE
// ======================================

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ======================================
// GET AVAILABLE CARS
// ======================================

app.get('/api/cars', async (req, res) => {
  try {
    const db = await getPool();

    const result = await db.request().query(`
      SELECT
        id,
        name,
        model,
        price_per_day,
        image_url,
        availability
      FROM dbo.cars
      WHERE availability = N'Available'
      ORDER BY id DESC
    `);

    res.json(result.recordset);

  } catch (err) {
    console.error('SQL Server error:', err);

    res.status(500).json({
      message: 'Could not load cars. Check SQL Server connection and permissions.'
    });
  }
});

// ======================================
// CREATE BOOKING
// ======================================

app.post('/api/bookings', async (req, res) => {
  try {
    const {
      customer_name,
      email,
      phone,
      car_id,
      pickup_date,
      return_date
    } = req.body;

    if (
      !customer_name?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !Number.isInteger(Number(car_id)) ||
      !pickup_date ||
      !return_date
    ) {
      return res.status(400).json({
        message: 'Please complete all fields.'
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        message: 'Please enter a valid email address.'
      });
    }

    const start = new Date(`${pickup_date}T00:00:00Z`);
    const end = new Date(`${return_date}T00:00:00Z`);

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start < today ||
      end <= start
    ) {
      return res.status(400).json({
        message: 'Choose valid dates. Return date must be after pickup date.'
      });
    }

    const db = await getPool();

    const carResult = await db.request()
      .input('carId', sql.Int, Number(car_id))
      .query(`
        SELECT id, price_per_day
        FROM dbo.cars
        WHERE id = @carId
          AND availability = N'Available'
      `);

    if (!carResult.recordset.length) {
      return res.status(404).json({
        message: 'Selected car is not available.'
      });
    }

    const days = Math.round(
      (end.getTime() - start.getTime()) / 86400000
    );

    const total =
      days * Number(carResult.recordset[0].price_per_day);

    const bookingResult = await db.request()
      .input('customerName', sql.NVarChar(120), customer_name.trim())
      .input('email', sql.NVarChar(150), email.trim())
      .input('phone', sql.NVarChar(30), phone.trim())
      .input('carId', sql.Int, Number(car_id))
      .input('pickupDate', sql.Date, pickup_date)
      .input('returnDate', sql.Date, return_date)
      .input('days', sql.Int, days)
      .input('total', sql.Decimal(12, 2), total)
      .query(`
        INSERT INTO dbo.bookings
        (
          customer_name,
          email,
          phone,
          car_id,
          pickup_date,
          return_date,
          total_days,
          total_price
        )
        OUTPUT INSERTED.id
        VALUES
        (
          @customerName,
          @email,
          @phone,
          @carId,
          @pickupDate,
          @returnDate,
          @days,
          @total
        )
      `);

    const bookingId = bookingResult.recordset[0].id;

    res.status(201).json({
      message: `Booking submitted! Your booking ID is #${bookingId}. Status: Pending.`,
      booking_id: bookingId
    });

  } catch (err) {
    console.error('SQL Server error:', err);

    res.status(500).json({
      message: 'Booking could not be saved. Check SQL Server connection and permissions.'
    });
  }
});

// ======================================
// ADMIN DASHBOARD SUMMARY
// ======================================

app.get('/api/admin/summary', async (req, res) => {
  try {
    const db = await getPool();

    const result = await db.request().query(`
      SELECT
        (SELECT COUNT(*) FROM dbo.cars) AS totalCars,
        (SELECT COUNT(*) FROM dbo.bookings) AS totalBookings,
        (SELECT COUNT(*)
         FROM dbo.bookings
         WHERE status = N'Pending') AS pendingBookings
    `);

    res.json(result.recordset[0]);

  } catch (err) {
    console.error('SQL Server error:', err);

    res.status(500).json({
      message: 'Could not load dashboard.'
    });
  }
});

// ======================================
// ADMIN: GET ALL BOOKINGS
// ======================================

app.get('/api/admin/bookings', async (req, res) => {
  try {
    const db = await getPool();

    const result = await db.request().query(`
      SELECT
        b.id,
        b.customer_name,
        b.email,
        b.phone,
        CONVERT(varchar(10), b.pickup_date, 23) AS pickup_date,
        CONVERT(varchar(10), b.return_date, 23) AS return_date,
        b.total_days,
        b.total_price,
        b.status,
        b.created_at,
        c.name AS car_name,
        c.model
      FROM dbo.bookings b
      JOIN dbo.cars c ON c.id = b.car_id
      ORDER BY b.created_at DESC
    `);

    res.json(result.recordset);

  } catch (err) {
    console.error('SQL Server error:', err);

    res.status(500).json({
      message: 'Could not load bookings.'
    });
  }
});

// ======================================
// ADMIN: UPDATE BOOKING STATUS
// ======================================

app.patch('/api/admin/bookings/:id', async (req, res) => {
  const allowed = [
    'Pending',
    'Approved',
    'Rejected',
    'Completed'
  ];

  const { status } = req.body;

  if (!allowed.includes(status)) {
    return res.status(400).json({
      message: 'Invalid booking status.'
    });
  }

  try {
    const db = await getPool();

    const result = await db.request()
      .input('status', sql.NVarChar(20), status)
      .input('id', sql.Int, Number(req.params.id))
      .query(`
        UPDATE dbo.bookings
        SET status = @status
        WHERE id = @id
      `);

    if (!result.rowsAffected[0]) {
      return res.status(404).json({
        message: 'Booking not found.'
      });
    }

    res.json({
      message: 'Booking status updated.'
    });

  } catch (err) {
    console.error('SQL Server error:', err);

    res.status(500).json({
      message: 'Could not update booking.'
    });
  }
});

// ======================================
// START SERVER
// ======================================

app.listen(PORT, () => {
  console.log(`DriveNow is running at http://localhost:${PORT}`);
});
