const SILONG_AUTH = {
  // Initialize authentication system
  init() {
    this.setupEventListeners();
    this.checkRememberedUser();
    this.setupPasswordStrength();
  },

  // Setup event listeners for forms and buttons
  setupEventListeners() {
    // Form switching
    const showSignup = document.getElementById("showSignup");
    const showLogin = document.getElementById("showLogin");

    if (showSignup) {
      showSignup.addEventListener("click", (e) => {
        e.preventDefault();
        this.showSignupForm();
      });
    }

    if (showLogin) {
      showLogin.addEventListener("click", (e) => {
        e.preventDefault();
        this.showLoginForm();
      });
    }

    // Form submissions
    const loginForm = document.getElementById("loginFormElement");
    const signupForm = document.getElementById("signupFormElement");

    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        this.handleLogin();
      });
    }

    if (signupForm) {
      signupForm.addEventListener("submit", (e) => {
        e.preventDefault();
        this.handleSignup();
      });
    }

    // Password visibility toggles
    this.setupPasswordToggles();

    // Forgot password
    const forgotPassword = document.querySelector(".forgot-password");
    if (forgotPassword) {
      forgotPassword.addEventListener("click", (e) => {
        e.preventDefault();
        this.handleForgotPassword();
      });
    }
  },

  // Show signup form
  showSignupForm() {
    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");

    if (loginForm && signupForm) {
      loginForm.classList.remove("active");
      signupForm.classList.add("active");
    }
  },

  // Show login form
  showLoginForm() {
    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");

    if (loginForm && signupForm) {
      signupForm.classList.remove("active");
      loginForm.classList.add("active");
    }
  },

  // Setup password visibility toggles
  setupPasswordToggles() {
    const toggleButtons = document.querySelectorAll(".toggle-password");

    toggleButtons.forEach((button) => {
      button.addEventListener("click", (e) => {
        const targetId = button.id;
        let inputField;

        if (targetId === "toggleLoginPassword") {
          inputField = document.getElementById("loginPassword");
        } else if (targetId === "toggleSignupPassword") {
          inputField = document.getElementById("signupPassword");
        } else if (targetId === "toggleConfirmPassword") {
          inputField = document.getElementById("confirmPassword");
        }

        if (inputField) {
          this.togglePasswordVisibility(inputField, button);
        }
      });
    });
  },

  // Toggle password visibility
  togglePasswordVisibility(inputField, button) {
    const icon = button.querySelector("i");

    if (inputField.type === "password") {
      inputField.type = "text";
      icon.classList.remove("fa-eye");
      icon.classList.add("fa-eye-slash");
    } else {
      inputField.type = "password";
      icon.classList.remove("fa-eye-slash");
      icon.classList.add("fa-eye");
    }
  },

  // Setup password strength indicator
  setupPasswordStrength() {
    const passwordInput = document.getElementById("signupPassword");
    const strengthBar = document.getElementById("passwordStrength");
    const strengthText = document.getElementById("passwordStrengthText");

    if (passwordInput && strengthBar && strengthText) {
      passwordInput.addEventListener("input", () => {
        const password = passwordInput.value;
        const strength = this.calculatePasswordStrength(password);

        this.updatePasswordStrength(strength, strengthBar, strengthText);
      });
    }
  },

  // Calculate password strength
  calculatePasswordStrength(password) {
    let strength = 0;

    // Length check
    if (password.length >= 8) strength += 25;
    if (password.length >= 12) strength += 15;

    // Character variety checks
    if (/[a-z]/.test(password)) strength += 15;
    if (/[A-Z]/.test(password)) strength += 15;
    if (/[0-9]/.test(password)) strength += 15;
    if (/[^a-zA-Z0-9]/.test(password)) strength += 15;

    return Math.min(strength, 100);
  },

  // Update password strength display
  updatePasswordStrength(strength, strengthBar, strengthText) {
    strengthBar.style.width = `${strength}%`;

    if (strength === 0) {
      strengthBar.style.backgroundColor = "#ecf0f1";
      strengthText.textContent = "Password strength";
      strengthText.style.color = "#7f8c8d";
    } else if (strength < 40) {
      strengthBar.style.backgroundColor = "#e74c3c";
      strengthText.textContent = "Weak";
      strengthText.style.color = "#e74c3c";
    } else if (strength < 70) {
      strengthBar.style.backgroundColor = "#f39c12";
      strengthText.textContent = "Fair";
      strengthText.style.color = "#f39c12";
    } else if (strength < 90) {
      strengthBar.style.backgroundColor = "#3498db";
      strengthText.textContent = "Good";
      strengthText.style.color = "#3498db";
    } else {
      strengthBar.style.backgroundColor = "#27ae60";
      strengthText.textContent = "Strong";
      strengthText.style.color = "#27ae60";
    }
  },

  // Handle login form submission
  handleLogin() {
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const rememberMe = document.getElementById("rememberMe").checked;

    // Basic validation
    if (!this.validateEmail(email)) {
      this.showAuthMessage("Please enter a valid email address", "error");
      return;
    }

    if (!password) {
      this.showAuthMessage("Please enter your password", "error");
      return;
    }

    // Show loading state
    const submitBtn = document.querySelector("#loginFormElement .auth-btn");
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Signing In...";
    submitBtn.disabled = true;

    // Simulate API call (replace with actual authentication)
    setTimeout(() => {
      // Check if user exists in localStorage
      const users = JSON.parse(localStorage.getItem("silong_users") || "[]");
      const user = users.find(
        (u) => u.email === email && u.password === password
      );

      if (user) {
        // Store current user session
        const userSession = {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          loginTime: new Date().toISOString(),
        };

        localStorage.setItem(
          "silong_current_user",
          JSON.stringify(userSession)
        );

        // Remember me functionality
        if (rememberMe) {
          localStorage.setItem("silong_remembered_email", email);
        } else {
          localStorage.removeItem("silong_remembered_email");
        }

        this.showAuthMessage("Login successful! Redirecting...", "success");

        // Redirect to homepage after successful login
        setTimeout(() => {
          window.location.href = "silong-homepage.html";
        }, 1500);
      } else {
        this.showAuthMessage("Invalid email or password", "error");
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }
    }, 1000);
  },

  // Handle signup form submission
  handleSignup() {
    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    // Validation
    if (!firstName || !lastName) {
      this.showAuthMessage("Please enter your first and last name", "error");
      return;
    }

    if (!this.validateEmail(email)) {
      this.showAuthMessage("Please enter a valid email address", "error");
      return;
    }

    if (password.length < 8) {
      this.showAuthMessage(
        "Password must be at least 8 characters long",
        "error"
      );
      return;
    }

    if (password !== confirmPassword) {
      this.showAuthMessage("Passwords do not match", "error");
      return;
    }

    // Show loading state
    const submitBtn = document.querySelector("#signupFormElement .auth-btn");
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Creating Account...";
    submitBtn.disabled = true;

    // Simulate API call (replace with actual registration)
    setTimeout(() => {
      // Check if user already exists
      const users = JSON.parse(localStorage.getItem("silong_users") || "[]");
      const existingUser = users.find((u) => u.email === email);

      if (existingUser) {
        this.showAuthMessage(
          "An account with this email already exists",
          "error"
        );
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        return;
      }

      // Create new user
      const newUser = {
        id: Date.now().toString(),
        firstName,
        lastName,
        email,
        password, // In real app, this should be hashed
        createdAt: new Date().toISOString(),
      };

      users.push(newUser);
      localStorage.setItem("silong_users", JSON.stringify(users));

      this.showAuthMessage(
        "Account created successfully! You can now login with your credentials.",
        "success"
      );

      // Reset form and switch to login form
      document.getElementById("signupFormElement").reset();

      // Reset password strength indicator
      const strengthBar = document.getElementById("passwordStrength");
      const strengthText = document.getElementById("passwordStrengthText");
      if (strengthBar && strengthText) {
        strengthBar.style.width = "0%";
        strengthBar.style.backgroundColor = "#ecf0f1";
        strengthText.textContent = "Password strength";
        strengthText.style.color = "#7f8c8d";
      }

      // Switch back to login form after successful signup
      setTimeout(() => {
        this.showLoginForm();
        // Pre-fill the email in login form
        document.getElementById("loginEmail").value = email;
      }, 2000);

      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }, 1000);
  },

  // Handle forgot password
  handleForgotPassword() {
    const email = prompt(
      "Please enter your email address to reset your password:"
    );

    if (email && this.validateEmail(email)) {
      // Check if user exists
      const users = JSON.parse(localStorage.getItem("silong_users") || "[]");
      const userExists = users.some((u) => u.email === email);

      if (userExists) {
        this.showAuthMessage(
          "Password reset instructions have been sent to your email",
          "success"
        );
      } else {
        this.showAuthMessage(
          "No account found with that email address",
          "error"
        );
      }
    } else if (email) {
      this.showAuthMessage("Please enter a valid email address", "error");
    }
  },

  // Check for remembered user
  checkRememberedUser() {
    const rememberedEmail = localStorage.getItem("silong_remembered_email");
    const currentUser = localStorage.getItem("silong_current_user");

    if (rememberedEmail && !currentUser) {
      document.getElementById("loginEmail").value = rememberedEmail;
      document.getElementById("rememberMe").checked = true;
    }
  },

  // Validate email format
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Show authentication messages
  showAuthMessage(message, type) {
    // Remove existing messages
    const existingMessage = document.querySelector(".auth-message");
    if (existingMessage) {
      existingMessage.remove();
    }

    // Create message element
    const messageEl = document.createElement("div");
    messageEl.className = `auth-message ${type}`;
    messageEl.textContent = message;

    // Add styles if not already added
    if (!document.getElementById("auth-message-styles")) {
      const styles = document.createElement("style");
      styles.id = "auth-message-styles";
      styles.textContent = `
                .auth-message {
                    padding: 1rem;
                    border-radius: 10px;
                    margin-bottom: 1rem;
                    font-weight: 500;
                    text-align: center;
                    animation: slideInDown 0.3s ease;
                }
                
                .auth-message.success {
                    background: #d4edda;
                    color: #155724;
                    border: 1px solid #c3e6cb;
                }
                
                .auth-message.error {
                    background: #f8d7da;
                    color: #721c24;
                    border: 1px solid #f5c6cb;
                }
                
                .auth-message.info {
                    background: #d1ecf1;
                    color: #0c5460;
                    border: 1px solid #bee5eb;
                }
                
                @keyframes slideInDown {
                    from {
                        transform: translateY(-10px);
                        opacity: 0;
                    }
                    to {
                        transform: translateY(0);
                        opacity: 1;
                    }
                }
            `;
      document.head.appendChild(styles);
    }

    // Add to current active form
    const activeForm = document.querySelector(".form-container.active");
    if (activeForm) {
      const form = activeForm.querySelector(".auth-form");
      if (form) {
        form.insertBefore(messageEl, form.firstChild);
      }
    }

    // Auto-remove success messages after 5 seconds
    if (type === "success") {
      setTimeout(() => {
        if (messageEl.parentNode) {
          messageEl.remove();
        }
      }, 5000);
    }
  },

  // Logout function (can be called from other pages)
  logout() {
    localStorage.removeItem("silong_current_user");
    window.location.href = "loginpage.html";
  },

  // Check if user is logged in (for other pages)
  isLoggedIn() {
    return !!localStorage.getItem("silong_current_user");
  },

  // Get current user data (for other pages)
  getCurrentUser() {
    const userData = localStorage.getItem("silong_current_user");
    return userData ? JSON.parse(userData) : null;
  },
};

// Initialize authentication when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  SILONG_AUTH.init();
});

// Export for potential module use
if (typeof module !== "undefined" && module.exports) {
  module.exports = SILONG_AUTH;
}
