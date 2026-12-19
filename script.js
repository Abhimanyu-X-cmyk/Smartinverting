const modal = document.getElementById('modal');

const title = document.getElementById('modalTitle');
const msg = document.getElementById('modalText');

// Open popup
function showModal(t, m) {
    title.textContent = t;
    msg.textContent = m;
    modal.classList.add('show');
}

// Close popup
function closeModal() {
    modal.classList.remove('show');
}

// Login button
document.getElementById('loginBtn').addEventListener('click', () => {
    showModal(
        'Customer login',
        'Secure customer accounts are planned for a later phase. This demo does not create accounts or collect personal information.'
    );
});

// Registration button
document.getElementById('signupBtn').addEventListener('click', () => {
    showModal(
        'Registration coming later',
        'Account registration will only be enabled after the business, compliance requirements and authorised provider arrangements are in place.'
    );
});

// Close button
document.getElementById('closeBtn').addEventListener('click', closeModal);

// Modal confirmation button
document.getElementById('modalOk').addEventListener('click', closeModal);

// Close popup when clicking outside it
modal.addEventListener('click', (event) => {
    if (event.target === modal) {
        closeModal();
    }
});

// Mobile navigation menu
document.getElementById('menuBtn').addEventListener('click', () => {
    document.getElementById('nav').classList.toggle('open');
});

// Close mobile menu after selecting a navigation link
document.querySelectorAll('#nav a').forEach((link) => {
    link.addEventListener('click', () => {
        document.getElementById('nav').classList.remove('open');
    });
});
