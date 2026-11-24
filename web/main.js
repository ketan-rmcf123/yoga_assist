import { UI } from './ui.js';
import { Auth } from './auth.js';

// Tabs
const tabs = document.querySelectorAll('nav.tabs button');
const sections = {
	login: document.getElementById('tab-login'),
	track: document.getElementById('tab-track'),
	guide: document.getElementById('tab-guide'),
};

tabs.forEach(btn => {
	btn.addEventListener('click', () => {
		tabs.forEach(b => b.classList.remove('active'));
		btn.classList.add('active');
		Object.values(sections).forEach(s => s.classList.remove('active'));
		sections[btn.dataset.tab].classList.add('active');
		// hide header welcome when in Track so live feed is clearer
		const welcomeEl = document.getElementById('welcomeUser');
		if (welcomeEl) {
			if (btn.dataset.tab === 'track') {
				welcomeEl.style.display = 'none';
			} else {
				welcomeEl.style.display = '';
			}
		}
	});
});

// Login wiring for local DB
const inputUsername = document.getElementById('inputUsername');
const inputPassword = document.getElementById('inputPassword');
const btnSignup = document.getElementById('btnSignup');
const btnSignin = document.getElementById('btnSignin');
const btnSignout = document.getElementById('btnSignout');
const loginStatus = document.getElementById('loginStatus');

async function updateLoginStatus() {
	const u = Auth.currentUser();
	loginStatus.textContent = u ? `Signed in: ${u.username}` : 'Not signed in';
	const welcomeEl = document.getElementById('welcomeUser');
	if (welcomeEl) {
		if (u) {
			welcomeEl.textContent = `Welcome, ${u.username}`;
		} else {
			welcomeEl.textContent = '';
		}
	}
}

btnSignup.addEventListener('click', async () => {
	const name = inputUsername.value.trim();
	const pass = inputPassword.value;
	if (!name || !pass) return alert('Enter username+password');
	try {
		await Auth.signup(name, pass);
		updateLoginStatus();
		alert('Signed up and signed in (local)');
	} catch (e) { alert('Signup failed: ' + e.message); }
});

btnSignin.addEventListener('click', async () => {
	const name = inputUsername.value.trim();
	const pass = inputPassword.value;
	if (!name || !pass) return alert('Enter username+password');
	try {
		await Auth.signin(name, pass);
		updateLoginStatus();
		alert('Signed in (local)');
	} catch (e) { alert('Signin failed: ' + e.message); }
});

btnSignout.addEventListener('click', () => {
	Auth.signout();
	updateLoginStatus();
});

// Initialize UI and show current user
document.addEventListener('DOMContentLoaded', async () => {
	await updateLoginStatus();
	// Initialize the modular UI (loads asanas and prepares Pose engine)
	await UI.init();
	// wire trial button
	const btnStartTrial = document.getElementById('btnStartTrial');
	const trialEmail = document.getElementById('trialEmail');
	const trialStatus = document.getElementById('trialStatus');
	if (btnStartTrial) {
		btnStartTrial.addEventListener('click', () => {
			const email = trialEmail && trialEmail.value && trialEmail.value.trim();
			if (!email) { alert('Enter an email to start the trial'); return; }
			// naive trial start: store end date in localStorage
			const ends = new Date(Date.now() + 7 * 24 * 3600 * 1000);
			localStorage.setItem('yoga_trial_ends', ends.toISOString());
			localStorage.setItem('yoga_trial_email', email);
			if (trialStatus) trialStatus.textContent = `Trial active until ${ends.toDateString()}`;
			alert('7-day trial started — enjoy!');
		});
		// show existing status if present
		const prev = localStorage.getItem('yoga_trial_ends');
		if (prev && trialStatus) {
			const dt = new Date(prev);
			trialStatus.textContent = `Trial active until ${dt.toDateString()}`;
		}
	}
	// Background slideshow: run continuously in the page background using provided images
	const bg = document.getElementById('bgSlideshow');
	const imgA = document.getElementById('bgA');
	const imgB = document.getElementById('bgB');
	// updated image files present in assets/images (use AVIF for smaller size)
	const bgImages = [
		'assets/images/photo-1545389336-cf090694435e.avif',
		'assets/images/photo-1640117227173-b6970c105b1e.avif'
	];

	function shuffle(a) {
		for (let i = a.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[a[i], a[j]] = [a[j], a[i]];
		}
	}

	(async function playBgSlideshow() {
		if (!imgA || !imgB || !bg) return;
		const imgs = bgImages.slice();
		shuffle(imgs);
		// keep slideshow visible behind content (bg has negative z-index)
		bg.classList.remove('hidden');

		let active = imgA;
		let inactive = imgB;
		active.classList.remove('active'); inactive.classList.remove('active');

		// continuous loop
		while (true) {
			for (let i = 0; i < imgs.length; i++) {
				const src = imgs[i];
				inactive.src = src;
				// trigger reflow then fade in
				void inactive.offsetWidth;
				inactive.classList.add('active');
				inactive.classList.remove('zoom-in', 'zoom-out');
				if (i % 2 === 0) inactive.classList.add('zoom-in'); else inactive.classList.add('zoom-out');

				// display each image for ~4s
				await new Promise(res => setTimeout(res, 4000));

				// fade out previous
				active.classList.remove('active', 'zoom-in', 'zoom-out');

				// swap
				[active, inactive] = [inactive, active];
			}
			// reshuffle images for next cycle
			shuffle(imgs);
		}
	})();
});
