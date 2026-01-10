const express = require('express');
const { DataTypes } = require('sequelize');
const sequelize = require('./database');

const app = express();

/* ======================
   MIDDLEWARE (PENTING)
====================== */
app.use(express.json()); // untuk raw JSON
app.use(express.urlencoded({ extended: true })); // untuk x-www-form-urlencoded

/* ======================
   MODEL
====================== */
const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  role: {
    type: DataTypes.STRING,
    defaultValue: 'customer'
  }
}, {
  tableName: 'users',
  timestamps: false
});

/* ======================
   INIT DB
====================== */
(async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to PostgreSQL');
    await sequelize.sync({ alter: true });
    console.log('✅ User table synced');
  } catch (e) {
    console.error('❌ DB error:', e.message);
  }
})();

/* ======================
   ROUTES CRUD
====================== */

// GET ALL USERS
app.get('/users', async (req, res) => {
  const users = await User.findAll();
  res.json(users);
});

// GET USER BY ID
app.get('/users/:id', async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }
  res.json(user);
});

// CREATE USER
app.post('/users', async (req, res) => {
  const { name, email, role } = req.body;

  if (!name || !email) {
    return res.status(400).json({
      success: false,
      message: 'name dan email wajib diisi'
    });
  }

  try {
    const user = await User.create({
      name,
      email,
      role: role || 'customer'
    });

    res.status(201).json({
      success: true,
      message: 'User berhasil dibuat',
      data: user
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});


// UPDATE USER
app.put('/users/:id', async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  await user.update({
    name: req.body.name,
    email: req.body.email,
    role: req.body.role
  });

  res.json({
    success: true,
    message: 'User berhasil diupdate',
    data: user
  });
});

// DELETE USER (ADA TANDA BERHASIL)
app.delete('/users/:id', async (req, res) => {
  const user = await User.findByPk(req.params.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  await user.destroy();

  return res.status(200).json({
    success: true,
    message: 'User berhasil dihapus'
  });
});


/* ======================
   RUN SERVER
====================== */
const PORT = process.env.PORT || 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 User Service running on port ${PORT}`);
});
