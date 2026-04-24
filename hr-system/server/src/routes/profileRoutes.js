const express = require("express");
const pool = require("../config/db");
const {
  authenticateUser,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/me", authenticateUser, async (req, res, next) => {
  try {
    const result = await pool.query(
      `
      SELECT u.id, u.first_name, u.last_name, u.email,
             r.name AS role, d.name AS department,
             p.phone, p.address, p.bio, p.skills,
             p.emergency_contact_name, p.emergency_contact_phone
      FROM users u
      JOIN roles r ON u.role_id = r.id
      LEFT JOIN departments d ON u.department_id = d.id
      LEFT JOIN profiles p ON u.id = p.user_id
      WHERE u.id = $1
      `,
      [req.user.id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.post("/me/changes", authenticateUser, async (req, res, next) => {
  try {
    const { field_name, old_value, new_value } = req.body;

    const result = await pool.query(
      `
      INSERT INTO profile_changes (user_id, field_name, old_value, new_value)
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [req.user.id, field_name, old_value, new_value]
    );

    res.json({
      message: "Change submitted for manager review",
      change: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
});

router.get(
  "/manager/changes",
  authenticateUser,
  authorizeRoles("manager", "admin"),
  async (req, res, next) => {
    try {
      const result = await pool.query(
        `
        SELECT pc.*, u.first_name, u.last_name, u.email
        FROM profile_changes pc
        JOIN users u ON pc.user_id = u.id
        WHERE pc.status = 'pending'
        ORDER BY pc.created_at DESC
        `
      );

      res.json(result.rows);
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  "/manager/changes/:id",
  authenticateUser,
  authorizeRoles("manager", "admin"),
  async (req, res, next) => {
    try {
      const { status, manager_comment } = req.body;
      const { id } = req.params;

      const result = await pool.query(
        `
        UPDATE profile_changes
        SET status = $1,
            manager_comment = $2,
            reviewed_at = CURRENT_TIMESTAMP
        WHERE id = $3
        RETURNING *
        `,
        [status, manager_comment, id]
      );

      res.json({
        message: "Change reviewed",
        change: result.rows[0],
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/manager/changes",
  authenticateUser,
  authorizeRoles("manager", "admin"),
  async (req, res, next) => {
    try {
      const result = await pool.query(`
        SELECT pc.*, u.first_name, u.last_name
        FROM profile_changes pc
        JOIN users u ON pc.user_id = u.id
        WHERE pc.status = 'pending'
      `);

      res.json(result.rows);
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  "/me/changes",
  authenticateUser,
  async (req, res, next) => {
    try {
      const { field_name, old_value, new_value } = req.body;

      const result = await pool.query(
        `INSERT INTO profile_changes (user_id, field_name, old_value, new_value)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [req.user.id, field_name, old_value, new_value]
      );

      res.json(result.rows[0]);
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/admin/users",
  authenticateUser,
  authorizeRoles("admin"),
  async (req, res, next) => {
    try {
      const result = await pool.query("SELECT * FROM users");
      res.json(result.rows);
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;