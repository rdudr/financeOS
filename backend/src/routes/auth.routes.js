const express = require("express");
const { body } = require("express-validator");
const { login, register } = require("../controllers/auth.controller");
const { asyncHandler } = require("../middleware/async.middleware");
const { validate } = require("../middleware/validate.middleware");

const router = express.Router();

router.post(
  "/register",
  [
    body("name").isString().isLength({ min: 2 }),
    body("email").isEmail(),
    body("password").isLength({ min: 6 }),
    validate
  ],
  asyncHandler(register)
);

router.post(
  "/login",
  [body("email").isEmail(), body("password").isString().notEmpty(), validate],
  asyncHandler(login)
);

module.exports = router;
