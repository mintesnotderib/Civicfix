
export const validateFullName = (fullName) => {
  if (!fullName || typeof fullName !== "string") {
    return "Full name is required";
  }

  if (fullName.trim().length < 3) {
    return "Full name must contain at least 3 characters";
  }

  if (fullName.trim().length > 60) {
    return "Full name cannot exceed 60 characters";
  }

  return null;
};

export const validateEmail = (email) => {
  if (!email || typeof email !== "string") {
    return "Email is required";
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email.trim())) {
    return "Please provide a valid email address";
  }

  return null;
};

export const validatePhone = (phone) => {
  if (!phone || typeof phone !== "string") {
    return "Phone number is required";
  }

  const normalizedPhone = phone.trim();

  if (!/^\+?[0-9]{9,15}$/.test(normalizedPhone)) {
    return "Please provide a valid phone number";
  }

  return null;
};

export const validatePassword = (password) => {
  if (!password || typeof password !== "string") {
    return "Password is required";
  }

  if (password.length < 8) {
    return "Password must contain at least 8 characters";
  }

  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter";
  }

  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter";
  }

  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one number";
  }

  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Password must contain at least one special character";
  }

  return null;
};
