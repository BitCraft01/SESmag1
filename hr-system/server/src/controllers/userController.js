const pool = require("../config/db");

exports.getAllUsers = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT u.id, u.first_name, u.last_name, u.email, r.name AS role, d.name AS department
      FROM users u
      JOIN roles r ON u.role_id = r.id
      LEFT JOIN departments d ON u.department_id = d.id
      ORDER BY u.id
    `);
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT 
        u.id, u.first_name, u.last_name, u.email,
        r.name AS role,
        d.name AS department,
        p.phone, p.address, p.bio, p.skills,
        p.emergency_contact_name, p.emergency_contact_phone,
        p.public_email, p.public_phone, p.public_bio
      FROM users u
      JOIN roles r ON u.role_id = r.id
      LEFT JOIN departments d ON u.department_id = d.id
      LEFT JOIN profiles p ON u.id = p.user_id
      WHERE u.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

exports.updateUserProfile = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      phone,
      address,
      bio,
      skills,
      emergency_contact_name,
      emergency_contact_phone,
      public_email,
      public_phone,
      public_bio
    } = req.body;

    const result = await pool.query(`
      UPDATE profiles
      SET
        phone = $1,
        address = $2,
        bio = $3,
        skills = $4,
        emergency_contact_name = $5,
        emergency_contact_phone = $6,
        public_email = $7,
        public_phone = $8,
        public_bio = $9,
        updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $10
      RETURNING *
    `, [
      phone,
      address,
      bio,
      skills,
      emergency_contact_name,
      emergency_contact_phone,
      public_email,
      public_phone,
      public_bio,
      id
    ]);

    res.json({
      message: "Profile updated successfully",
      profile: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};