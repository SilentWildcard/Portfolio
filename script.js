

// ===================================
// BSD PORTFOLIO — INTERACTIVE SYSTEM
// ===================================

// 1. LIVE SYSTEM CLOCK

function updateClock() {
    const now = new Date();

    const time = now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });

    document.title = `The Book | ${time}`;
}

setInterval(updateClock, 1000);
updateClock();


// 2. SCROLL REVEAL ANIMATION

const sections = document.querySelectorAll('section');

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, {
    threshold: 0.15
});

sections.forEach(section => {
    section.classList.add('reveal');
    observer.observe(section);
});


// 3. ACTIVE NAVIGATION HIGHLIGHT

const navLinks = document.querySelectorAll('.navbar nav a');

window.addEventListener('scroll', () => {
    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop - 150;

        if (window.scrollY >= sectionTop) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');

        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});


// 4. CONSOLE IDENTITY

console.log(
    "%c THE BOOK HAS BEEN OPENED. ",
    "background: #9e2638; color: white; padding: 10px; font-size: 14px;"
);



async function testSupabaseConnection() {
    const { data, error } = await window.supabaseClient
        .from("projects")
        .select("id")
        .limit(1);

    if (error) {
        console.error("Supabase connection failed:", error.message);
        return;
    }

    console.log("Supabase connected successfully!");
    console.log("Projects retrieved:", data);
}

testSupabaseConnection();
