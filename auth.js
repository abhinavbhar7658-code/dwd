/* ============================================================
   DWD — Authentication Module (Supabase Auth)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
    const connected = initSupabase();

    // ---- DOM References ----
    const authModal = document.getElementById('authModal');
    const authOverlay = document.getElementById('authOverlay');
    const loginTab = document.getElementById('loginTab');
    const signupTab = document.getElementById('signupTab');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const loginBtn = document.getElementById('loginFormBtn');
    const signupBtn = document.getElementById('signupFormBtn');
    const closeAuthBtn = document.getElementById('closeAuthModal');
    const navAuthBtn = document.getElementById('navAuthBtn');
    const authStatus = document.getElementById('authStatus');
    const contactForm = document.getElementById('contactForm');
    const contactStatus = document.getElementById('contactStatus');

    // ---- Auth Modal Controls ----
    function openModal() {
        if (authModal) {
            authModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeModal() {
        if (authModal) {
            authModal.classList.remove('active');
            document.body.style.overflow = '';
            clearStatus();
        }
    }

    if (navAuthBtn) navAuthBtn.addEventListener('click', (e) => { e.preventDefault(); openModal(); });
    if (closeAuthBtn) closeAuthBtn.addEventListener('click', closeModal);
    if (authOverlay) authOverlay.addEventListener('click', closeModal);

    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && authModal && authModal.classList.contains('active')) {
            closeModal();
        }
    });

    // ---- Tab Switching ----
    if (loginTab) loginTab.addEventListener('click', () => {
        loginTab.classList.add('active');
        signupTab.classList.remove('active');
        loginForm.classList.add('active');
        signupForm.classList.remove('active');
        clearStatus();
    });

    if (signupTab) signupTab.addEventListener('click', () => {
        signupTab.classList.add('active');
        loginTab.classList.remove('active');
        signupForm.classList.add('active');
        loginForm.classList.remove('active');
        clearStatus();
    });

    // ---- Status Messages ----
    function showStatus(msg, type) {
        if (authStatus) {
            authStatus.textContent = msg;
            authStatus.className = 'auth-status ' + type;
        }
    }

    function clearStatus() {
        if (authStatus) {
            authStatus.textContent = '';
            authStatus.className = 'auth-status';
        }
    }

    function showContactStatus(msg, type) {
        if (contactStatus) {
            contactStatus.textContent = msg;
            contactStatus.className = 'contact-status ' + type;
            setTimeout(() => {
                contactStatus.textContent = '';
                contactStatus.className = 'contact-status';
            }, 6000);
        }
    }

    // ---- Email Validation ----
    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // ---- Update UI Based on Auth State ----
    function updateAuthUI(user) {
        if (!navAuthBtn) return;
        if (user) {
            navAuthBtn.innerHTML = '<i class="bx bx-log-out"></i> Logout';
            navAuthBtn.title = user.email;
            navAuthBtn.onclick = (e) => { e.preventDefault(); handleLogout(); };
        } else {
            navAuthBtn.innerHTML = '<i class="bx bx-user"></i> Login';
            navAuthBtn.title = 'Login / Sign Up';
            navAuthBtn.onclick = (e) => { e.preventDefault(); openModal(); };
        }
    }

    // ---- Sign Up ----
    if (signupBtn) signupBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        const sb = getSupabase();
        if (!sb) {
            showStatus('Supabase not configured. Update credentials in env.js', 'error');
            return;
        }

        const name = document.getElementById('signupName').value.trim();
        const email = document.getElementById('signupEmail').value.trim();
        const password = document.getElementById('signupPassword').value;

        // Validation
        if (!name || !email || !password) {
            showStatus('Please fill in all fields.', 'error');
            return;
        }
        if (!isValidEmail(email)) {
            showStatus('Please enter a valid email address.', 'error');
            return;
        }
        if (password.length < 6) {
            showStatus('Password must be at least 6 characters.', 'error');
            return;
        }

        signupBtn.disabled = true;
        signupBtn.textContent = 'Creating account...';

        try {
            const { data, error } = await sb.auth.signUp({
                email,
                password,
                options: { data: { full_name: name } }
            });

            if (error) {
                showStatus(error.message, 'error');
            } else if (data.user && data.user.identities && data.user.identities.length === 0) {
                showStatus('An account with this email already exists.', 'error');
            } else {
                showStatus('Account created! Check your email to confirm.', 'success');
                document.getElementById('signupName').value = '';
                document.getElementById('signupEmail').value = '';
                document.getElementById('signupPassword').value = '';
            }
        } catch (err) {
            showStatus('An unexpected error occurred. Please try again.', 'error');
            console.error('Signup error:', err);
        } finally {
            signupBtn.disabled = false;
            signupBtn.textContent = 'Sign Up';
        }
    });

    // ---- Login ----
    if (loginBtn) loginBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        const sb = getSupabase();
        if (!sb) {
            showStatus('Supabase not configured. Update credentials in env.js', 'error');
            return;
        }

        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        // Validation
        if (!email || !password) {
            showStatus('Please fill in all fields.', 'error');
            return;
        }
        if (!isValidEmail(email)) {
            showStatus('Please enter a valid email address.', 'error');
            return;
        }

        loginBtn.disabled = true;
        loginBtn.textContent = 'Signing in...';

        try {
            const { data, error } = await sb.auth.signInWithPassword({ email, password });

            if (error) {
                showStatus(error.message, 'error');
            } else {
                showStatus('Logged in successfully!', 'success');
                updateAuthUI(data.user);
                setTimeout(closeModal, 1200);
            }
        } catch (err) {
            showStatus('An unexpected error occurred. Please try again.', 'error');
            console.error('Login error:', err);
        } finally {
            loginBtn.disabled = false;
            loginBtn.textContent = 'Login';
        }
    });

    // ---- Logout ----
    async function handleLogout() {
        const sb = getSupabase();
        if (!sb) return;
        try {
            await sb.auth.signOut();
            updateAuthUI(null);
        } catch (err) {
            console.error('Logout error:', err);
        }
    }

    // ---- Contact Form Submission ----
    if (contactForm) contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const sb = getSupabase();

        const name = document.getElementById('contactName').value.trim();
        const email = document.getElementById('contactEmail').value.trim();
        const phone = document.getElementById('contactPhone').value.trim();
        const service = document.getElementById('contactService').value;
        const message = document.getElementById('contactMessage').value.trim();

        // Validation
        if (!name || !email || !message) {
            showContactStatus('Please fill in all required fields.', 'error');
            return;
        }
        if (!isValidEmail(email)) {
            showContactStatus('Please enter a valid email address.', 'error');
            return;
        }

        const submitBtn = contactForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="bx bx-loader-alt bx-spin"></i> Sending...';

        try {
            if (sb) {
                // Save to Supabase database
                const { error } = await sb.from('contacts').insert([{
                    name, email, phone, service, message
                }]);

                if (error) {
                    showContactStatus('Failed to send message. Please try again.', 'error');
                    console.error('Contact form error:', error);
                } else {
                    showContactStatus('Message sent successfully! We\'ll get back to you within 24 hours.', 'success');
                    contactForm.reset();
                }
            } else {
                // Supabase not configured — demo mode
                showContactStatus('Demo mode: Message received! Configure Supabase in env.js to enable database storage.', 'success');
                contactForm.reset();
            }
        } catch (err) {
            showContactStatus('An unexpected error occurred. Please try again.', 'error');
            console.error('Contact form error:', err);
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="bx bx-send"></i> Send Message';
        }
    });

    // ---- Check Existing Session on Load ----
    async function checkSession() {
        const sb = getSupabase();
        if (!sb) return;
        try {
            const { data: { session } } = await sb.auth.getSession();
            if (session) updateAuthUI(session.user);
        } catch (err) {
            console.error('Session check error:', err);
        }
    }
    checkSession();

    // ---- Listen for Auth State Changes ----
    function listenAuthChanges() {
        const sb = getSupabase();
        if (!sb) return;
        try {
            sb.auth.onAuthStateChange((event, session) => {
                updateAuthUI(session?.user || null);
            });
        } catch (err) {
            console.error('Auth listener error:', err);
        }
    }
    listenAuthChanges();
});
